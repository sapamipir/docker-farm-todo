import "./ListToDoLists.css";
import { useRef, useState } from "react";
import { BiSolidTrash, BiPlus } from "react-icons/bi";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Table from "react-bootstrap/Table";

function ListToDoLists({
    listSummaries,
    handleSelectList,
    handleNewToDoList,
    handleDeleteToDoList,
}){
    const labelRef = useRef();
    const [inputError, setInputError] = useState(false);

    const onSubmit = () => {
        const value = labelRef.current.value.trim();
        if (value) {
            handleNewToDoList(value);
            labelRef.current.value = "";
            setInputError(false);
        } else {
            setInputError(true);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
        }
    };

    const handleDeleteClick = (evt, id, name) => {
        evt.stopPropagation();
        if (window.confirm(`¿Está seguro de que desea eliminar la lista "${name}"?`)) {
            handleDeleteToDoList(id);
        }
    };

    const handleRowKeyDown = (e, id) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleSelectList(id);
        }
    };

    if (listSummaries === null){
        return (
            <div aria-live="polite">
                <Row>
                    <Col>
                        <p>Cargando listas de tareas...</p>
                    </Col>
                </Row>
            </div>
        );

    } else if (listSummaries.length === 0) {
        return(
            <div className="box">
                <div className="header-section">
                    <h2>📋 Mis Listas de Tareas</h2>
                    <p>Crea tu primera lista para comenzar</p>
                </div>
                <div className="form-section">
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label htmlFor="new-list-input">Nombre de la lista</Form.Label>
                            <Form.Control
                                id="new-list-input"
                                ref={labelRef}
                                type="text"
                                required
                                aria-required="true"
                                aria-invalid={inputError}
                                aria-describedby={inputError ? "list-error" : undefined}
                                placeholder="Ej: Tareas del hogar, Proyectos trabajo..."
                                onKeyDown={handleKeyDown}
                                onChange={() => setInputError(false)}
                                isInvalid={inputError}
                            ></Form.Control>
                            {inputError && (
                                <Form.Text id="list-error" className="text-danger">
                                    Por favor, ingrese un nombre para la lista.
                                </Form.Text>
                            )}
                            <Form.Text className="text-muted">
                                Escribe un nombre descriptivo para tu lista
                            </Form.Text>
                        </Form.Group>
                        <Button variant="primary" onClick={onSubmit} aria-label="Crear nueva lista">
                            <BiPlus className="me-1" /> Nueva Lista
                        </Button>
                    </Form>
                </div>
            </div>
        );
    }
    return(
        <div className="box">
            <div className="header-section">
                <h2>📋 Mis Listas de Tareas</h2>
                <p>Gestiona todas tus listas en un solo lugar</p>
            </div>

            <div className="form-section">
                <Row>
                    <Col md={8}>
                        <Form.Group className="mb-3 mb-md-0">
                            <Form.Control
                                id="new-list-input-main"
                                ref={labelRef}
                                type="text"
                                required
                                aria-required="true"
                                aria-invalid={inputError}
                                aria-describedby={inputError ? "list-error-main" : undefined}
                                placeholder="Nueva lista de tareas..."
                                onKeyDown={handleKeyDown}
                                onChange={() => setInputError(false)}
                                isInvalid={inputError}
                            ></Form.Control>
                            {inputError && (
                                <Form.Text id="list-error-main" className="text-danger">
                                    Por favor, ingrese un nombre para la lista.
                                </Form.Text>
                            )}
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Button variant="primary" onClick={onSubmit} aria-label="Crear nueva lista" className="w-100">
                            <BiPlus className="me-1" /> Crear Lista
                        </Button>
                    </Col>
                </Row>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Listas Existentes</h3>
                <span className="list-count-badge">{listSummaries.length} lista{listSummaries.length !== 1 ? 's' : ''}</span>
            </div>

            <Table hover aria-label="Listas de tareas existentes" className="mb-0">
                <caption className="visually-hidden">Lista de tareas existentes</caption>
                <thead>
                    <tr>
                        <th scope="col">Nombre Lista</th>
                        <th scope="col">Tareas</th>
                        <th scope="col" className="text-end">Acciones</th>
                    </tr>
                </thead>
                <tbody aria-live="polite">
                    {listSummaries.map((summary)=>(
                        <tr
                            key={summary.id}
                            className="summary"
                            onClick={() => handleSelectList(summary.id)}
                            onKeyDown={(e) => handleRowKeyDown(e, summary.id)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Seleccionar lista ${summary.name}, ${summary.item_count} tareas`}
                        >
                            <td className="fw-medium">{summary.name}</td>
                            <td><span className="count">{summary.item_count}</span></td>
                            <td className="text-end">
                                <span
                                    className="trash"
                                    role="button"
                                    tabIndex={0}
                                    onClick={(evt) => handleDeleteClick(evt, summary.id, summary.name)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            if (window.confirm(`¿Está seguro de que desea eliminar la lista "${summary.name}"?`)) {
                                                handleDeleteToDoList(summary.id);
                                            }
                                        }
                                    }}
                                    aria-label={`Eliminar lista ${summary.name}`}
                                >
                                    <BiSolidTrash aria-hidden="true"/>
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}

export default ListToDoLists;