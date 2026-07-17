"use strict";

const {
    EMPTY,
    Subject,
    interval
} = require("rxjs");

const {
    takeUntil
} = require("rxjs/operators");
const { ConsoleLogger } = require("@nebulae/backend-node-tools").log;
const crypto = require("crypto");
const { brokerFactory } = require("@nebulae/backend-node-tools").broker;
const broker = brokerFactory();
const Event = require("@nebulae/event-store").Event;
const { eventSourcing } = require("../../tools/event-sourcing");
const MATERIALIZED_VIEW_TOPIC = "emi-gateway-materialized-view-updates";
/**
 * Singleton instance
 */
let instance;

class VehicleGenerator {

    constructor() {
        this.running = false;
        this.stopGeneration$ = new Subject();

        this.generatorSubscription = null;
    }


    generateRandomVehicle() {

        const types = [
            "Sedan",
            "SUV",
            "Pickup",
            "Truck",
            "Motorcycle"
        ];

        const powerSources = [
            "Gasoline",
            "Diesel",
            "Electric",
            "Hybrid"
        ];

        return {
            type: types[Math.floor(Math.random() * types.length)],
            powerSource: powerSources[Math.floor(Math.random() * powerSources.length)],
            hp: Math.floor(Math.random() * 500) + 50,
            year: Math.floor(Math.random() * 26) + 2000,
            topSpeed: Math.floor(Math.random() * 180) + 120
        };

    }


    generateAid(vehicle) {

        return crypto
            .createHash("sha256")
            .update(JSON.stringify(vehicle))
            .digest("hex");

    }
    /**
     * Se ejecuta cuando inicia el microservicio.
     */
    get start$() {
        return EMPTY;
    }

    /**
     * Se ejecuta cuando el microservicio se detiene.
     */
    startGeneration() {

        if (this.running) {
            return;
        }

        this.running = true;

        this.stopGeneration$ = new Subject();

        this.generatorSubscription = interval(50)
            .pipe(
                takeUntil(this.stopGeneration$)
            )
            .subscribe(() => {

                const vehicle = this.generateRandomVehicle();

                const event = {
                    at: "Vehicle",
                    et: "Generated",
                    aid: this.generateAid(vehicle),
                    timestamp: Date.now(),
                    data: vehicle
                };

                ConsoleLogger.i(
                    JSON.stringify(event, null, 2)
                );

                const esEvent = new Event({
                    eventType: "VehicleGenerated",
                    eventTypeVersion: 1,
                    aggregateType: "Vehicle",
                    aggregateId: event.aid,
                    data: vehicle,
                    user: "VehicleGenerator"
                });

                eventSourcing.emitEvent$(
                    esEvent,
                    { autoAcknowledgeKey: process.env.MICROBACKEND_KEY }
                ).subscribe(
                    () => ConsoleLogger.i("VehicleGenerated event stored"),
                    err => ConsoleLogger.e(err)
                );
                broker.send$(
                    "fleet/vehicles/generated",
                    "VehicleGenerated",
                    event
                ).subscribe(
                    () => ConsoleLogger.i("VehicleGenerated MQTT published"),
                    err => ConsoleLogger.e(err)
                );
            });

    }

    /**
     * Detiene la generación de vehículos.
     */
    stopGeneration() {
        if (!this.running) {
            return;
        }

        this.running = false;

        this.stopGeneration$.next(true);
        this.stopGeneration$.complete();

        if (this.generatorSubscription) {
            this.generatorSubscription.unsubscribe();
            this.generatorSubscription = null;
        }


    }
}

module.exports = () => {
    if (!instance) {
        instance = new VehicleGenerator();
    }
    return instance;
};