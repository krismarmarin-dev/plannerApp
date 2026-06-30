import { useState } from "react";
import Connection from "../Connection/Connection";
import Registro from "../Registro/Registro";
import App from "../App";

const Formulario = () => {
const [vista, setVista] = useState([]);

    return(
       
        <form className="row g-3 needs-validation" noValidate>

{/* --------------------NOMBRE-------------------- */}
  <div className="col-md-4">
    <label htmlFor="validationCustom01" className="form-label">Nombre completo</label>
    <input type="text" className="form-control" id="validationCustom01"  required></input>
    <div className="valid-feedback">
      Looks good!
    </div>
  </div>

{/* ----------------------EDAD------------------------- */}
  <div className="col-md-4">
    <label htmlFor="validationCustom02" className="form-label">Edad</label>
    <input type="text" className="form-control" id="validationCustom02"  required></input>
    <div className="valid-feedback">
      Looks good!
    </div>
  </div>
 
  
 {/* ---------------------------DIRECCION----------------------------- */}
  <div className="col-md-6">
    <label htmlFor="htmlFor" className="form-label">Direccion</label>
    <input type="text" className="form-control" id="validationCustom03" required></input>
    <div className="invalid-feedback" id="invalid-feedback">
      Please provide a valid city.
    </div>
  </div>


  {/* -------------------------HORARIO-------------------------- */}
  <div className="col-md-3">
    <label htmlFor="htmlFor" className="form-label">Horario de clase</label>
    <select className="form-select" id="validationCustom04" required>
      <option value="">selecciona</option>
      <option>Mañanas-Lunes a Viernes</option>
      <option>Tardes-Lunes a Viernes</option>
      <option>Mañanas-Fines de semana</option>
      <option>Tardes-Fines de semanas</option>  
    </select>
</div>

{/* --------------------------FECHA DE INICIO----------------------- */}
<div>
    <div className="invalid-feedback">
      Por favor seleccione una Fecha.
    </div>
  </div>
  <div className="col-md-3">
    <label htmlFor="validationCustom05" className="form-label">Zip</label>
    <input type="date" className="form-control" id="validationCustom05" required/>
    <div className="invalid-feedback">
      Please provide a valid zip.
    </div>
  </div>

{/* ---------------------------------TERMINOS Y CONDICIONES---------------------- */}
  <div className="col-12">
    <div className="form-check">
      <input className="form-check-input" type="checkbox" value="" id="invalidCheck" required></input>
      <label className="form-check-label" htmlFor="invalidCheck">
        Acepta terminos y condiciones
      </label>
      <div className="invalid-feedback">
        debes aceptar antes de enviar.
      </div>
    </div>
  </div>
  <div className="col-12">
    <button className="btn btn-primary" onClick={submitForm} type="button" >Submit form</button>
  </div>
</form>
    
  );



function submitForm(){
 
  console.log("submit btn");


 const listOfvista =
     vista.map(
        vista => <Registro key={vista.id} vista={vista}></Registro>
     )

     
          console.log("POST YAY");

    let formName = document.getElementById("validationCustom01").value;
    let formAge = document.getElementById("validationCustom02").value; 
    let formAddress = document.getElementById("validationCustom03").value;
    let formSchedule = document.getElementById("validationCustom04").value;
  
     if (!formName || !formAge || !formAddress || !formSchedule) {

      console.log("Rellene los campos");
      
      let aviso = document.getElementsByClassName("invalid-feedback").value;
      
      
     }

     
    let newUser = ({ id: listOfvista.length + 1
                , name: formName
                , age: formAge
                , address : formAddress
                , schedule: formSchedule
                }
            );

        setVista(
            [
                ...vista, newUser
                
            ]
        )

    
        console.log(newUser);
    let xhr = new XMLHttpRequest();
 
           xhr.open("POST", "http://localhost:8080/apicurso/newPlanners", true);
           xhr.setRequestHeader("Content-Type", "application/json");
           xhr.send(JSON.stringify(newUser));                
        
      
    
    

   
}
}


  
export default Formulario;