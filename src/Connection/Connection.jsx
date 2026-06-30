import { useEffect, useState } from "react";
import Registro from "../Registro/Registro";

const Connection = (props) => {
  const [vista, setvista] = useState([]);

  useEffect(() => {
    let xhr = new XMLHttpRequest();

    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        const data = JSON.parse(xhr.responseText);
        setvista(data);
      }
    };

    xhr.open("GET", "http://localhost:8080/apicurso/planners", true);
    xhr.send();
  }, []);


  const listOfvista =
     vista.map(
        vista => <Registro key={vista.id} vista={vista}></Registro>
     )
     
  return (
    <div>
      <h2>Alumnos</h2>
      <ul>
        {listOfvista}
      </ul>
    </div>
  );
};



export default Connection;