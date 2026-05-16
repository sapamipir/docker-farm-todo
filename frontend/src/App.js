import { useEffect, useState } from "react";
import axios from "axios";
import ListToDoLists from "./ListTodoLists";
import ToDoList from "./ToDoList";
import Container from "react-bootstrap/Container";
import Alert from "react-bootstrap/Alert";
import Spinner from "react-bootstrap/Spinner";

function App(){
  const [listSummaries, setListSummaries] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() =>{
    reloadData().catch(handleError);
  }, []);

  function handleError(err) {
    console.error(err);
    setError("Error al cargar los datos. Por favor, intente de nuevo.");
    setIsLoading(false);
  }

  async function reloadData() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/lists");
      const data = await response.data;
      setListSummaries(data);
    } catch (err) {
      handleError(err);
      return;
    }
    setIsLoading(false);
  }

  function handleNewToDoList(newName){
    const updateData = async () => {
      try {
        const newListData = { name: newName };
        await axios.post(`/api/lists`, newListData);
        await reloadData();
      } catch (err) {
        handleError(err);
      }
    };
    updateData();
  }

  function handleDeleteToDoList(id){
    const updateData = async () =>{
      try {
        await axios.delete(`/api/lists/${id}`);
        await reloadData();
      } catch (err) {
        handleError(err);
      }
    };
    updateData();
  }

  function handleSelectList(id){
    setSelectedItem(id);
  }

  function backToList(){
    setSelectedItem(null);
    reloadData().catch(handleError);
  }

  if (selectedItem === null){
    return(
      <div className="App" role="main" aria-live="polite" aria-busy={isLoading}>
        {error && (
          <Alert variant="danger" role="alert" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {isLoading ? (
          <div className="text-center my-5" aria-label="Cargando listas de tareas">
            <Spinner animation="border" role="status" variant="primary">
              <span className="visually-hidden">Cargando...</span>
            </Spinner>
            <p className="mt-2">Cargando listas de tareas...</p>
          </div>
        ) : (
          <ListToDoLists
            listSummaries={listSummaries}
            handleSelectList={handleSelectList}
            handleNewToDoList={handleNewToDoList}
            handleDeleteToDoList={handleDeleteToDoList}
          />
        )}
      </div>
    );
  }else{
    return(
      <Container fluid="md">
        <div className="App" role="main" aria-live="polite">
          {error && (
            <Alert variant="danger" role="alert" dismissible onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <ToDoList listId={selectedItem} handleBackButton={backToList}/>
        </div>
      </Container>
    );
  }
}

export default App;