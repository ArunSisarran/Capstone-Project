import React, {useState}from 'react'
import {Link, useNavigate } from "react-router-dom";
import '../css/ConfirmationCard.css'

function ConfirmationCard({isConfirmed,isClosed}){

    const [ingredients,setIngredients] = useState(["banana","broccoli","ground beef"]);

    const [edit, setIsEditting] = useState(false);
    
    return (
        <div className= "pop-up">
            <div className = "card">
                <button className="close-button" onClick={isClosed}>x</button>
                {
                    edit?(
                        <>
                        <h4>Please editing below:</h4>
                        </>
                    ):(
                <h4> We detected these possible ingredients:</h4>
                    )
                }
                <div className="ingredients-list">
                {ingredients.map((ingredient,id)=>(
                    <div className="ingredients"key={id}>
                        {edit ? (
                            <input 
                                value = {ingredient}
                                onChange = {(e)=>{
                                    const updateIngredients = [...ingredients];
                                    updateIngredients[id] = e.target.value;
                                    setIngredients(updateIngredients);
                                }}
                            />
                        ):(
                          <div>        {ingredient}</div>
                            )
                        }       
                    </div>
                ))}
                </div>

            {edit ?( 
                <div className = "confirmation-button">
                <button className="correct-button"onClick={()=>setIsEditting(false)} >Save</button>
                </div>
            ):(
                <div className = "confirmation-button">
            <button className = "correct-button" onClick={isConfirmed}>Confirm</button>
            <button className = "edit-button" onClick={()=>setIsEditting(true)} > No, let me edit </button>  
            </div>
            )
            }
            </div>
        </div>
    
    )
}

export default ConfirmationCard;