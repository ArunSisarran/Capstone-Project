import React, {useState, useEffect} from 'react'
import {useParams} from 'react-router-dom'
import '../css/ResultDetailsPage.css'
import Divider from '@mui/material/Divider';
import {base_url} from '../api/api.js'

function ResultDetailsPage({result}){
    const {id} = useParams();
    
    const [recipeContent, setRecipeContent] = useState(null);

    useEffect(()=>{
        if(!id) return;

        fetch(`${base_url}/recipes/${id}`)
            .then(res => res.json())
            .then(data => setRecipeContent(data))
            .catch(error => console.error("Failed to get recipe content!", error))
    },[id])

    if(!recipeContent){
        return <div>Loading Recipe Content!</div>
    }

    //since the db instructions include ingredients and instructions
    //let split the text

    const content = recipeContent.instructions || "";

    //get the text for instructions step
    const instructions_steps = content 
    .split(/\r?\n/) // \n\r new line split
    .filter(line => line.includes(".")) // keep the sentence with "."
    .slice(0, -1) // remove the database source from 
    .map((line, index) => ({
        step: index + 1, // for each step on instructions
        content: line.replace(/^\s*\d+\.\s*/, "") 
    }));

    //get the text for the ingredient list
    const ingredients_details = content 
        .split(/\r?\n/)
        .filter(line => !line.includes(".") && line.trim()!=="") // remove the sentence include "." and empty line
        .slice(1) // remove the first line since it is "instructions"
        .slice(0, -1)
        .map((line, index) => ({
            step: index + 1,
            content: line.replace(/^[-\d.]+\s*/, "")
        }));

        console.log("ingredients details list:", ingredients_details);


    return(

    <div className = "resultpage">
        <div className="result-details">

            <div className="recipe-title">
                <h1>{recipeContent.title}</h1>
            </div>
          <div className="img-cover">
                <img src={recipeContent.image_url} alt="" />
            </div> 
            
           <Divider sx={{backgroundColor:"rgb(89,54,45)"}} />
            
            <div className="recipe-content">
                <p>Cooking Time: {recipeContent.prep_time_minutes}</p>
                <div className="dietary-tag">
                        Dietary-tag:
                <ul style={{marginLeft:"7%"}}>
                
                {recipeContent.dietary_tags.map((dietaryTag)=>(
                    <li key={dietaryTag.id}>{dietaryTag.name}</li>
               ))}
                </ul>
               </div>
                <div className="ingredient-lists">
                    Ingredients:
                    <ul style={{marginLeft:"7%"}}>
                        {ingredients_details.map((ingredient)=>(
                            <li key={ingredients_details.step}>{ingredient.content}</li>
                        ))}
                    </ul>
                </div>
                <p>Instructions:</p>
                <ol>{instructions_steps.map(step=>(
                    <li key= {instructions_steps.step}>
                    {step.content}
                    </li>
                    
                ))}</ol>
            </div> 

        </div>
    </div>
    )
}

export default ResultDetailsPage;