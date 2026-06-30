import { useState } from "react";
import CalculatorPiano from "./CalculatorPiano/CalculatorPiano";
import Connection from "./Connection/Connection";
import Formulario from "./Formulario/Formulario"

import './App.css';

const App = (props) => {
  const [vista, setVista] = useState("");

  function submitForm(vista){
    setVista(vista)
  }

  return (
    <>
    <img id="logo" src="logo.svg" height="50" width="50" />
           
           
      <div id="container" >
        <button className="btn " onClick={() => setVista("calculadora")}>
          Calculadora
        </button>

        <button className="btn " onClick={() => setVista("Alumnos")}>
          Alumnos
        </button>

        <button className="btn " onClick={() => setVista("citas")}>
          Citas
        </button>

        <button className="btn " onClick={() => setVista("ganancias")}>
          Ganancias
        </button>

        <button className="btn " onClick={() => setVista("recursos")}>
          Recursos
        </button>
      </div>

      <div>
        <h1>INSCRIBETE YA</h1>
        <button onClick={() => setVista("formulario")}>Registro</button>
      </div>

      <hr />

      {vista === "calculadora" && <CalculatorPiano />}

      {vista === "Alumnos" && <Connection />}

      {vista === "citas" && <h2>Citas</h2>}

      {vista === "ganancias" && <h2>Ganancias</h2>}

      {vista === "recursos" && <h2>Recursos</h2>}

      {vista === "formulario" && <Formulario submitForm={submitForm}/>}
      </>
  )
}


export default App;