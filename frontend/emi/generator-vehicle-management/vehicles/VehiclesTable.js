import React, { useEffect, useState } from 'react';
import { Icon, Table, TableBody, TableCell, TablePagination, TableRow, Checkbox } from '@material-ui/core';
import { FuseScrollbars } from '@fuse';
import { withRouter } from 'react-router-dom';
import VehiclesTableHead from './VehiclesTableHead';
import * as Actions from '../store/actions';
import { useDispatch, useSelector } from 'react-redux';
import { useSubscription } from "@apollo/react-hooks";
import { MDText } from 'i18n-react';
import i18n from "../i18n";
import { onGeneratorVehicleModified } from "../gql/Vehicle";
import { FixedSizeList as List } from "react-window";
import { Typography } from "@material-ui/core";

function VehiclesTable(props) {
    const dispatch = useDispatch();
    const vehicles = useSelector(({ VehicleManagement }) => VehicleManagement.vehicles.data);
    const { filters, rowsPerPage, page, order, totalDataCount } = useSelector(({ VehicleManagement }) => VehicleManagement.vehicles);
    const user = useSelector(({ auth }) => auth.user);
    const [selected, setSelected] = useState([]);
    const T = new MDText(i18n.get(user.locale));

    const onGeneratorVehicleModifiedData = useSubscription(...onGeneratorVehicleModified({ id: "ANY" }));

    useEffect(() => {
        dispatch(Actions.setVehiclesFilterOrganizationId(user.selectedOrganization.id));
    }, [user.selectedOrganization]);
    useEffect(() => {
        if (filters.organizationId) {
            dispatch(Actions.getVehicles({ filters, order, page, rowsPerPage }));
        }
    }, [dispatch, filters, order, page, rowsPerPage, onGeneratorVehicleModifiedData.data]);


    function handleRequestSort(event, property) {
        const id = property;
        let direction = 'desc';

        if (order.id === property && order.direction === 'desc') {
            direction = 'asc';
        }

        dispatch(Actions.setVehiclesOrder({ direction, id }));
    }


    function handleRequestRemove(event, property) {
        dispatch(Actions.removeVehicles(selected, { filters, order, page, rowsPerPage }));
    }

    function handleSelectAllClick(event) {
        if (event.target.checked) {
            setSelected(vehicles.map(n => n.id));
            return;
        }
        setSelected([]);
    }

    function handleClick(item) {
        props.history.push('/vehicle-mng/vehicles/' + item.id + '/' + item.name.replace(/[\s_·!@#$%^&*(),.?":{}|<>]+/g, '-').toLowerCase());
    }

    function handleCheck(event, id) {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        }
        else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        }
        else if (selectedIndex === selected.length - 1) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        }
        else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1)
            );
        }

        setSelected(newSelected);
    }

    function handleChangePage(event, page) {
        dispatch(Actions.setVehiclesPage(page));
    }

    function handleChangeRowsPerPage(event) {
        dispatch(Actions.setVehiclesRowsPerPage(event.target.value));
    }

    return (
        <div className="w-full flex flex-col">

            <Typography
                variant="h4"
                className="flex items-center justify-center w-full mb-16"
            >
                {T.translate("vehicles.generated_realtime")}

            </Typography>


            <FuseScrollbars className="flex-grow overflow-x-auto">

                <Table className="min-w-xs" aria-labelledby="tableTitle">

                    <VehiclesTableHead
                        numSelected={selected.length}
                        order={order}
                        onSelectAllClick={handleSelectAllClick}
                        onRequestSort={handleRequestSort}
                        onRequestRemove={handleRequestRemove}
                        rowCount={vehicles.length}
                    />

                    <TableBody>
                        {
                            vehicles.map(n => {
                                const isSelected = selected.indexOf(n.id) !== -1;
                                const vehicleInfo = n.description
                                    ? JSON.parse(n.description)
                                    : {};
                                return (
                                    <TableRow
                                        className="h-64 cursor-pointer"
                                        hover
                                        role="checkbox"
                                        aria-checked={isSelected}
                                        tabIndex={-1}
                                        key={n.id}
                                        selected={isSelected}
                                        onClick={event => handleClick(n)}
                                    >
                                        <TableCell className="w-48 px-4 sm:px-12" padding="checkbox">
                                            <Checkbox
                                                checked={isSelected}
                                                onClick={event => event.stopPropagation()}
                                                onChange={event => handleCheck(event, n.id)}
                                            />
                                        </TableCell>

                                        <TableCell>
                                            {vehicleInfo.year}
                                        </TableCell>

                                        <TableCell>
                                            {vehicleInfo.type}
                                        </TableCell>

                                        <TableCell align="right">
                                            {vehicleInfo.hp}
                                        </TableCell>

                                        <TableCell align="right">
                                            {vehicleInfo.topSpeed}
                                        </TableCell>

                                        <TableCell>
                                            {vehicleInfo.powerSource}
                                        </TableCell>

                                    </TableRow>
                                );
                            })}
                    </TableBody>
                </Table>
            </FuseScrollbars>

            <TablePagination
                component="div"
                count={totalDataCount}
                rowsPerPage={rowsPerPage}
                page={page}
                backIconButtonProps={{
                    'aria-label': 'Previous Page'
                }}
                nextIconButtonProps={{
                    'aria-label': 'Next Page'
                }}
                onChangePage={handleChangePage}
                onChangeRowsPerPage={handleChangeRowsPerPage}
                labelRowsPerPage={T.translate("vehicles.rows_per_page")}
                labelDisplayedRows={({ from, to, count }) => `${from}-${to === -1 ? count : to} ${T.translate("vehicles.of")} ${count}`}
            />
        </div>
    );
}

export default withRouter(VehiclesTable);
