import {useEffect, useState} from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import {base_url} from '../api/api.js';

const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// picks from the backend's ingredient list so every add has an id to match on -Arun
function AddIngredient({have, onAdd, autoFocus = false}){
    const [options, setOptions] = useState([]);
    const [failed, setFailed] = useState(false);
    const [input, setInput] = useState("");

    useEffect(() => {
        fetch(`${base_url}/ingredients`)
            .then((res) => res.ok ? res.json() : Promise.reject(res.status))
            .then(setOptions)
            .catch(() => setFailed(true));
    }, []);

    // scans can name a variant ("Sliced Cheese") of an id we already have -Arun
    const takenIds = new Set(have.map((item) => item.ingredient_id));
    const takenNames = new Set(have.map((item) => item.name.toLowerCase()));
    const listed = input && have.some((item) => item.name.toLowerCase().includes(input.trim().toLowerCase()));
    return (
        <Autocomplete
            className="add-ingredient"
            options={options.filter((o) => !takenIds.has(o.id) && !takenNames.has(o.name))}
            getOptionLabel={(o) => titleCase(o.name)}
            loading={!failed && options.length === 0}
            value={null}
            inputValue={input}
            onInputChange={(_, v, reason) => { if (reason !== "reset") setInput(v); }}
            onChange={(_, o) => { if (o){ onAdd({name: titleCase(o.name), count: 1, ingredient_id: o.id, manual: true}); setInput(""); } }}
            noOptionsText={!input ? "Start typing an ingredient" : listed ? "Already in your list" : "We don’t have recipes for that yet"}
            renderInput={(params) => (
                <TextField {...params} label="Add an ingredient" autoFocus={autoFocus}
                           error={failed} helperText={failed ? "We couldn’t load the ingredient list. Refresh to try again." : " "}/>
            )}
        />
    );
}

export default AddIngredient;
