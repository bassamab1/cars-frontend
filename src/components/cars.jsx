import React from "react";

export default function Cars({make,model,year,price}) {
  

 

  return (
   <li>
    <p>make:{make}</p>
    <p>model:{model}</p>
    <p>year:{year}</p>
    <p>price:{price}</p>
   </li>
  );
}