import "./ToDoList.css";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { BiSolidTrash } from "react-icons/bi";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Table from "react-bootstrap/Table";
import Spinner from "react-bootstrap/Spinner";

function ToDoList({listId, handleBackButton}){
    const labelRef = useRef();
    const [listData, setListData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [inputError, setInputError] = useState(false);

    useEffect(() => {
        fetchData();
    },[listId]);

    async function fetchData() {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/lists/${listId}`);
            const newData = await response.data;
            setListData(newData);
        } catch (err) {
            console.error(err);
            setError("Error al cargar las tareas. Por favor, intente de nuevo.");
        }
        setIsLoading(false);
    }

    function handleCreateItem(){
        const label = labelRef.current.value.trim();
        if (!label) {
            setInputError(true);
            return;
        }

        const updateData = async () =>{
            try {
                const response = await axios.post(`/api/lists/${listData.id}/items`,{
                    label : label,
                });
                setListData(await response.data);
                labelRef.current.value = "";
                setInputError(false);
            } catch (err) {
                console.error(err);
                setError("Error al crear la tarea.");
            }
        };
        updateData();
    }

    function handleDeleteItem(id, itemLabel){
        if (window.confirm(`¿Está seguro de que desea eliminar la tarea "${itemLabel}"?`)) {
            const updateData = async () =>{
                try {
                    const response = await axios.delete(
                        `/api/lists/${listData.id}/items/${id}`
                    );
                    setListData(await response.data);
                } catch (err) {
                    console.error(err);
                    setError("Error al eliminar la tarea.");
                }
            };
            updateData();
        }
    }

    function handleCheckToggle(itemId, newState, itemLabel){
        const updateData = async () =>{
            try {
                const response = await axios.patch(
                    `/api/lists/${listData.id}/checked_state`,
                    {
                        item_id : itemId,
                        checked_state : newState,
                    }
                );
                setListData(await response.data);
            } catch (err) {
                console.error(err);
                setError("Error al actualizar el estado de la tarea.");
            }
        }
        updateData();
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleCreateItem();
        }
    };

    const handleRowKeyDown = (e, itemId, newState, label) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCheckToggle(itemId, newState, label);
        }
    };

    if (isLoading) {
        return(
            <div className="ToDoList loading" aria-live="polite" aria-busy="true">
                <Button variant="secondary" onClick={handleBackButton}>
                    ⬅️ Regresar
                </Button>
                <div className="text-center my-4" aria-label="Cargando tareas">
                    <Spinner animation="border" role="status" variant="primary">
                        <span className="visually-hidden">Cargando...</span>
                    </Spinner>
                    <p className="mt-2">Cargando tareas...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return(
            <div className="ToDoList" role="alert">
                <Button variant="secondary" onClick={handleBackButton}>
                    ⬅️ Regresar
                </Button>
                <div className="alert alert-danger mt-3" role="alert">
                    {error}
                </div>
                <Button variant="primary" onClick={fetchData}>
                    Reintentar
                </Button>
            </div>
        );
    }

    return(
        <div className="box" aria-live="polite">
            <Row className="text-center">
                <Col>
                    <h3>Lista de tareas: {listData.name}</h3>
                </Col>
            </Row>
            <Row>
                <Col>
                    <Button variant="secondary" onClick={handleBackButton}>⬅️ Regresar</Button>
                </Col>
            </Row>

            <div className="box">
                <Form>
                    <Form.Group>
                        <Form.Label htmlFor="new-item-input">Nueva Tarea</Form.Label>
                        <Form.Control
                            id="new-item-input"
                            ref={labelRef}
                            type="text"
                            placeholder="Nueva Tarea"
                            aria-required="true"
                            aria-invalid={inputError}
                            aria-describedby={inputError ? "item-error" : undefined}
                            onKeyDown={handleKeyDown}
                            onChange={() => setInputError(false)}
                            isInvalid={inputError}
                        ></Form.Control>
                        {inputError && (
                            <Form.Text id="item-error" className="text-danger">
                                Por favor, ingrese una descripción para la tarea.
                            </Form.Text>
                        )}
                        <Form.Text className="text-muted">
                            Agrega una nueva tarea al proyecto.
                        </Form.Text>
                    </Form.Group>
                    <Button variant="primary" onClick={handleCreateItem} aria-label="Agregar nueva tarea">
                        Agregar Tarea
                    </Button>
                </Form>

            </div>
            {listData.items.length > 0 ? (
                <Table aria-label={`Tareas de ${listData.name}`}>
                    <caption className="visually-hidden">Lista de tareas</caption>
                    <thead>
                        <tr>
                            <th scope="col">Tarea</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                       {listData.items.map((item) => (
                           <tr
                               key={item.id}
                               className={item.checked ? "item checked" : "item"}
                               onClick={()=> handleCheckToggle(item.id, !item.checked, item.label)}
                               onKeyDown={(e) => handleRowKeyDown(e, item.id, !item.checked, item.label)}
                               role="checkbox"
                               aria-checked={item.checked}
                               tabIndex={0}
                               aria-label={`${item.label}, ${item.checked ? 'completado' : 'pendiente'}`}
                           >
                               <td>
                                   <span aria-hidden="true">{item.checked ? "✅" : "⭕"} </span>
                                   <span className="label">{item.label}</span>
                               </td>
                               <td>{item.checked ? "Completado" : "Pendiente"}</td>
                               <td>
                                   <span
                                       className="trash"
                                       role="button"
                                       tabIndex={0}
                                       onClick={(event) =>{
                                           event.stopPropagation();
                                           handleDeleteItem(item.id, item.label);
                                       }}
                                       onKeyDown={(e) => {
                                           if (e.key === "Enter" || e.key === " ") {
                                               e.preventDefault();
                                               handleDeleteItem(item.id, item.label);
                                           }
                                       }}
                                       aria-label={`Eliminar tarea ${item.label}`}
                                   >
                                       <BiSolidTrash aria-hidden="true"/>
                                   </span>
                               </td>
                           </tr>
                       ))}
                    </tbody>
                </Table>
            ):(
                <div className="box" role="status">
                    <p>No hay tareas actualmente. Agregue una nueva tarea arriba.</p>
                </div>
            )}
        </div>
    );
}

export default ToDoList;