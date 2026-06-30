import { useState } from "react";

const Registro = (props) => {


    return (       
        <>
        <table>
            <thead>
                
            </thead>
            <tbody>
            <tr>
           <th>
           
                <details>
        <summary> {props.vista.name}</summary>
          {props.vista.id}        
            <br/>
            {props.vista.age}
            <br/>
            {props.vista.address}
        </details>

           <br/>
         
           </th> 
            </tr>
            
            </tbody>
            </table>
           
        </>
        
        );
}

export default Registro;