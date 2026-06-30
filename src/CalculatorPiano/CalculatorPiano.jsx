import { useState } from "react";
import '../App.css';

// ─── Constants ───────────────────────────────────────────────────────────────
const CalculatorPiano = () => {
    

    
const PRICE_PER_HOUR = 10;
const MAX_HOURS = 10;
const TIME_SLOTS = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00"];
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const STORAGE_KEY = "kriss-piano-appointments";


const page = useState([]);

  return (
   <>
<div>
       <button onClick={() => setMostrar(true)}>Calculadora</button>

    </div>
    <div>
      <h1>HOLA</h1>
    </div>


      <div className="w-full max-w-sm">
       
          <div >
            <h2 >Calculadora</h2>
            <p >{PRICE_PER_HOUR}€ por hora de clase</p>
          </div>

          <p >¿Cuántas horas de clase?</p>
          <div >
            <button onClick={() => change(-1)} > - </button>
            <div >
              <span ></span>
            </div>
            <button onClick={() => change(1)} >+</button>
          </div>

          <div >
            <div >
                <span>Precio/hora</span><span>{PRICE_PER_HOUR}€</span>
                </div>
            <div >
                <span>Horas</span><span></span>
                </div>
                
            <hr />
            <div>
              <span>Total</span><span>€</span>
            </div>
          </div>

          <button>
            📅 Continuar a la Agenda
          </button>
       
      </div>
  </>
  );
}

export default CalculatorPiano
