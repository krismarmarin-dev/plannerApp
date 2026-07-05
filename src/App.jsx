import { useState } from "react";
import CalculatorPiano from "./CalculatorPiano/CalculatorPiano";
import Connection from "./Connection/Connection";
import Formulario from "./Formulario/Formulario"
import Schedule from "./Schedule/Schedule";

import './App.css';

const App = () => {
  const [vista, setVista] = useState("");

  return (
    <>
    <img id="logo" src="piano-logo.svg" height="50" width="50" />
           
           
      <div id="container" >
        <button className="btn " onClick={() => setVista("inicio")}>
          Inicio
        </button>

        <button className="btn " onClick={() => setVista("nosotros")}>
           Nosotros
        </button>

        <button className="btn " onClick={() => setVista("clases")}>
          Clases
        </button>

        <button className="btn " onClick={() => setVista("horario")}>
          Horario
        </button>

        <button className="btn " onClick={() => setVista("formulario")}>
          Inscribete
        </button>
      </div>


      <div><img id="fondo" src="fondo.jpeg"></img></div>





      {vista === "inicio" }

      {vista === "agenda" && <Connection />}

      {vista === "citas" && <h2>Citas</h2>}

      {vista === "horario" && <Schedule/>}

      {vista === "recursos" && <Schedule/>}

      {vista === "formulario" && <Formulario/>}
      </>
  )
}


export default App;
