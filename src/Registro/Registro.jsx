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
           
           <br/>
           {props.vista.id}
           <br/>
            {props.vista.name}
            <br/>
            {props.vista.age}
            <br/>
            {props.vista.address}
           </th> 
            </tr>
            
            </tbody>
            </table>
           
        </>
        
        );
}

export default Registro;