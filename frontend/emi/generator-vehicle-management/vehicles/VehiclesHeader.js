import React, { useState, useEffect } from 'react';
import { Paper, Button, Input, Icon, Typography, Hidden, IconButton } from '@material-ui/core';
import { ThemeProvider } from '@material-ui/styles';
import { FuseAnimate } from '@fuse';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import * as Actions from '../store/actions';
import { MDText } from 'i18n-react';
import i18n from "../i18n";
import _ from '@lodash';
import { useEventCallback } from 'rxjs-hooks'
import { debounceTime } from "rxjs/operators";
import { useMutation } from "@apollo/react-hooks";
import {
    GeneratorStartGeneration,
    GeneratorStopGeneration
} from "../gql/Vehicle";
import { useQuery } from "@apollo/react-hooks";


function VehiclesHeader(props) {
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const mainTheme = useSelector(({ fuse }) => fuse.settings.mainTheme);
    const searchTextFilter = useSelector(({ VehicleManagement }) => VehicleManagement.vehicles.filters.name);
    const [searchText, setSearchText] = useState(searchTextFilter)
    const [keywordCallBack, keyword] = useEventCallback(
        (event$) => event$.pipe(debounceTime(500))
    )

    const T = new MDText(i18n.get(user.locale));

    const [startGeneration] = useMutation(
        GeneratorStartGeneration({}).mutation
    );

    const [stopGeneration] = useMutation(
        GeneratorStopGeneration({}).mutation
    );

 

    function handleSearchChange(evt) {
        keywordCallBack(evt.target.value);
        setSearchText(evt.target.value);
    }


    function handleStartGeneration() {
        startGeneration()
            .then(console.log)
            .catch(console.error);
    }

    function handleStopGeneration() {
        stopGeneration()
            .then(console.log)
            .catch(console.error);
    }


    useEffect(() => {
        if (keyword !== undefined && keyword !== null)
            dispatch(Actions.setVehiclesFilterName(keyword))
    }, [keyword]);

    return (
        <div className="flex flex-1 w-full items-center justify-between">

            <Hidden lgUp>
                <IconButton
                    onClick={(ev) => props.pageLayout.current.toggleLeftSidebar()}
                    aria-label="open left sidebar"
                >
                    <Icon>filter_list</Icon>
                </IconButton>
            </Hidden>

            <div className="flex items-center">
                <FuseAnimate animation="transition.expandIn" delay={300}>
                    <Icon className="text-32 mr-0 sm:mr-12">commute</Icon>
                </FuseAnimate>
                <FuseAnimate animation="transition.slideLeftIn" delay={300}>
                    <Typography className="hidden sm:flex" variant="h5">
                        {T.translate("vehicles.generator_title")}
                    </Typography>
                </FuseAnimate>
            </div>

            <FuseAnimate animation="transition.slideRightIn" delay={350}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleStartGeneration}
                    style={{ marginLeft: 8 }}
                >
                    {T.translate("vehicles.start")}
                </Button>
            </FuseAnimate>

            <FuseAnimate animation="transition.slideRightIn" delay={400}>
                <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleStopGeneration}
                    style={{ marginLeft: 8 }}
                >
                    {T.translate("vehicles.stop")}
                </Button>
            </FuseAnimate>
            <div style={{ marginLeft: 30 }}>

                <Typography variant="body1">
                    <strong>{T.translate("vehicles.status")}:
                    </strong> {T.translate("vehicles.running")}
                </Typography>

            </div>


        </div>

    );
}

export default VehiclesHeader;
