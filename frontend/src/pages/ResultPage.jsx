import React, {useState,useEffect} from 'react'
import {useParams, useLocation} from 'react-router-dom'
import {base_url} from '../api/api.js'
import RecipeCard from '../components/RecipeCard'
import '../css/ResultPage.css'
import Grid from '@mui/material/Grid';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';

function ResultPage({history,setHistory,favorites,setFavorites,savedforlater,setSavedForLater,result,setResult}) {
        // use for render api
    const [dietaryTag, setDietaryTag] = useState([]);


    {/*Set Up Filters */}
    const [keyword, setKeyword] = useState("");//not for keyword yet

    const handleClick = () => {
        console.info('You clicked the Chip.');
    };


    //scan results from HomePage, undefined when browsing -Arun
    const scanItems = useLocation().state?.items;

    //matched recipes for the scan, or all recipes when browsing -Arun
    useEffect(()=>{
        const ids = [...new Set((scanItems || []).map((item) => item.ingredient_id).filter(Boolean))];
        if (scanItems && ids.length === 0){
            setResult([]);
            return;
        }
        const url = scanItems
            ? `${base_url}/recipes/match?` + ids.map((id) => `ingredient_ids=${id}`).join("&")
            : `${base_url}/recipes?skip=0&limit=20`;
        fetch(url)
        .then((res)=> res.ok ? res.json() : [])
        .then((json) => {
            setResult(json);
        });
    },[scanItems])

        useEffect(()=>{
        fetch(`${base_url}/dietary-tags`)
        .then((res)=>res.json())
        .then((json) => {
            setDietaryTag(json);
        });
    },[])



    //when the user is choosing
    const[filters, setFilters]= useState({AllergyFood:[],DietaryTag:[]});

    //after the user finished, and click apply
    const [appliedFilters, setAppliedFilters] =  useState({AllergyFood:[],DietaryTag:[]});

    //update
    const handleApplyFilter = () =>{
       // console.log("before apply:", appliedFilters)
        //console.log("after apply:",filters)

        setAppliedFilters({...filters});
    };

    //clear
    const handleResetFilter = ()=>{
        setFilters({AllergyFood:[],DietaryTag:[]});
        setAppliedFilters({AllergyFood:[],DietaryTag:[]});
    }

    //handle change for Allergy food 
    const handleChangeAllergyFood = (e) =>{
        const {checked,value} = e.target;

        //update filters
        setFilters(prev => ({
            ...prev,  // save another category
            AllergyFood:checked
                ? [...prev.AllergyFood,value] // checked = true
                :prev.AllergyFood.filter(food=>food!==value) // checked = false
        })); 
    }

    const handleChangeDietaryTag = (e) =>{
        const {checked,value} = e.target;

        setFilters(prev => ({
            ...prev,
            DietaryTag:checked
                ? [...prev.DietaryTag,value]
                :prev.DietaryTag.filter(tag=>tag!==value)
        }));
    }


     const filteredControl = result.filter((recipe) => {

        //if the recipe have the ingredient which user's allergy food which would not show up
       const matchedAllergyFood =
        appliedFilters.AllergyFood.length === 0 ||
        !recipe.ingredients.some((ingredient)=>(appliedFilters.AllergyFood.includes(ingredient.name)))

        //match same dietary tag
        const matchedDietaryTag = 
        appliedFilters.DietaryTag.length === 0||
        recipe.dietary_tags.some((dietaryTag)=>(appliedFilters.DietaryTag.includes(dietaryTag.name)))

        return matchedAllergyFood && matchedDietaryTag
        
    });

        //mobile design
        const [showFilter, setShowFilter] = useState(false);

    return(
        <>
        <div className="result">
            <div className="header">
                 Recipe Recommendation Generating...
            </div>

            <div className="result-section">            
                <div  className="filter-control"> 
                    <div className = "filter-title">Filter</div>
                        <div className="allergy-category"> Allergy Food:
                            <FormGroup  onChange={handleChangeAllergyFood}>
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px'}} checked = {filters.AllergyFood.includes("egg")}value ="egg" />}label= "egg"/>
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }}  checked = {filters.AllergyFood.includes("milk")}value="milk"/>}  label="milk" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }} checked = {filters.AllergyFood.includes("peanut")} value = "peanut" />}  label="peanut" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px'}}   checked = {filters.AllergyFood.includes("soy")}value = "soy" />} label="soy" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }}  checked = {filters.AllergyFood.includes("wheat")}value = "wheat"/>}  label="wheat" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }}  checked = {filters.AllergyFood.includes("tree nut")} value = "tree nut"/>} label="tree nut" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }} checked = {filters.AllergyFood.includes("shellfish")} value = "shellfish" />}  label="shellfish" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px'}} checked = {filters.AllergyFood.includes("fish")} value = "fish"/>}  label="fish" />
                            <FormControlLabel control={<Checkbox sx={{minHeight:0,height:'10px' }}  checked = {filters.AllergyFood.includes("seasame")}value = "seasame"/>}  label="seasame" />
                            {/*<TextField />*/}
                            </FormGroup>
                        </div>
 
                        <div className="dietary-category"> Dietary-Restriction:
                            <FormGroup onChange={handleChangeDietaryTag}>
                                {dietaryTag.map((dietary)=>(
                                 <FormControlLabel control={<Checkbox  sx={{minHeight:0,height:'10px' }} checked = {filters.DietaryTag.includes(dietary.name)} value= {dietary.name} />}  key={dietary.id}  label = {dietary.name}/>
                                ))

                                }

                            </FormGroup>
                        </div> 
                     
                        <button className="filter-button" onClick = {handleApplyFilter}>Apply filter </button>                       
                        <button className="filter-button" onClick = {handleResetFilter}>Reset filter </button>     
        
                </div>

                {/*Card-Section*/}
                <div className="card">  
                
        
                
                 <div className="ingredients-tags">
                
                <button className = "mobile-filter-button" onClick={()=>setShowFilter(true)}> Filter </button>
                
                <p>Ingredients Tags:  </p>
                <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap:'wrap'}}>
                {(scanItems || []).map((item) => (
                <Chip
                    label={item.count > 1 ? `${item.name} ×${item.count}` : item.name}
                    key ={item.name}
                    variant="outlined"
                    title={item.ingredient_id ? "" : "No recipes use this ingredient yet"}

                    //faded when no recipe uses this ingredient -Arun
                    sx = {{color:'rgb(89,54,45)', border: '1px solid rgb(89,54,45)', opacity: item.ingredient_id ? 1 : 0.5}}

                />
                        ))}
                </Stack>
            </div>

            <Divider sx={{backgroundColor:"rgb(89,54,45)"}} />

                    {scanItems && result.length === 0 && (
                        <p style={{padding:'24px'}}>No recipes match these ingredients yet. Try another photo.</p>
                    )}

                    <Grid container spacing = {2} sx ={{p:3, width:"100%", boxSizing:"border-box"}}>
                        {filteredControl.map((recipe) => (
                            <Grid recipe size={{xs:12,sm:6,md:4}} key={recipe.id}>
                                <RecipeCard 
                                    recipe={recipe} 
                                    history = {history}
                                    setHistory = {setHistory}
                                    favorites = {favorites} 
                                    setFavorites = {setFavorites}
                                    savedforlater = {savedforlater}
                                    setSavedForLater = {setSavedForLater}
                                />
                            </Grid>
                        ))}
                    </Grid>
                
                </div>
            </div>
            </div>
        </>
    );
}

export default ResultPage;