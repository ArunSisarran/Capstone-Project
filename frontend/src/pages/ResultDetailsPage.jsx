import {useEffect, useState} from 'react'
import {Link, useNavigate, useParams} from 'react-router-dom'
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import RestaurantRounded from '@mui/icons-material/RestaurantRounded';
import SearchOffRounded from '@mui/icons-material/SearchOffRounded';
import EmptyState from '../components/EmptyState'
import FavoriteButton from '../components/FavoriteButton'
import SavedForLaterButton from '../components/SavedForLaterButton'
import {parseRecipe} from '../utils/parseRecipe.js'
import {base_url} from '../api/api.js'
import '../css/ResultDetailsPage.css'

const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function ResultDetailsPage({result, favorites, setFavorites, savedforlater, setSavedForLater}){
    const {id} = useParams();
    const navigate = useNavigate();
    const [loaded, setLoaded] = useState({id: null, recipe: null});

    useEffect(() => {
        let live = true;
        fetch(`${base_url}/recipes/${id}`)
            .then((res) => res.ok ? res.json() : null)
            .catch(() => null)
            .then((recipe) => { if (live) setLoaded({id, recipe}); });
        return () => { live = false; };
    }, [id]);

    const goBack = () => window.history.length > 1 ? navigate(-1) : navigate("/result");
    const back = (
        <Button variant="text" startIcon={<ArrowBackRounded/>} onClick={goBack} className="recipe__back">Back</Button>
    );

    if (loaded.id !== id){
        return (
            <main className="page-shell recipe" aria-busy="true">
                {back}
                <Skeleton variant="rectangular" className="recipe__hero" sx={{height: "auto"}}/>
                <Skeleton width="60%" height={48}/>
                <Skeleton width="30%"/>
            </main>
        );
    }

    const recipe = loaded.recipe;
    if (!recipe){
        return (
            <main className="page-shell recipe">
                {back}
                <EmptyState icon={<SearchOffRounded fontSize="inherit"/>} title="We couldn’t find that recipe"
                            text="It may have been removed, or the server isn’t running."
                            action={<Button component={Link} to="/result">Browse all recipes</Button>}/>
            </main>
        );
    }

    const {ingredients, steps, credit} = parseRecipe(recipe.instructions);
    const ingredientLines = ingredients.length ? ingredients : recipe.ingredients.map((i) => titleCase(i.name));
    // match fields only exist when the user came from a scan's results -Arun
    const match = result.find((r) => r.id === recipe.id && typeof r.matched_count === "number");
    const missing = (match?.missing_ingredients || []).map((i) => i.name);
    const tags = recipe.dietary_tags.map((t) => titleCase(t.name));

    return (
        <main className="page-shell recipe">
            {back}
            <article className="recipe__article">
                <header className="recipe__intro">
                    <div className="recipe__stage">
                        <div className="recipe__hero">
                            {recipe.image_url ? (
                                <img src={recipe.image_url} alt={recipe.title}/>
                            ) : (
                                <span className="recipe__placeholder"><RestaurantRounded fontSize="inherit"/></span>
                            )}
                        </div>
                    </div>

                    <div className="recipe__head">
                        {/* some imported titles run to 70 characters -Arun */}
                        <Typography variant="display" component="h1" className="recipe__title"
                                    sx={{fontSize: recipe.title.length > 40 ? "var(--text-section)" : "var(--text-display-s)"}}>{recipe.title}</Typography>
                        {tags.length > 0 && (
                            <Typography variant="meta" component="p" className="recipe__tags">
                                {tags.map((t) => <span key={t}>{t}</span>)}
                            </Typography>
                        )}

                        <dl className="recipe__facts">
                            {match && <div><dt>You have</dt><dd>{match.matched_count} of {match.total_ingredients}</dd></div>}
                            <div><dt>Ingredients</dt><dd>{ingredientLines.length}</dd></div>
                            <div><dt>Steps</dt><dd>{steps.length}</dd></div>
                            {recipe.prep_time_minutes ? <div><dt>Prep</dt><dd>{recipe.prep_time_minutes} min</dd></div> : null}
                        </dl>

                        {match && (missing.length === 0 ? (
                            <p className="recipe-card__status is-have">You have everything</p>
                        ) : (
                            <p className="recipe-card__status is-miss">Missing: {missing.join(", ")}</p>
                        ))}

                        <div className="recipe__actions">
                            <FavoriteButton recipe={recipe} favorites={favorites} setFavorites={setFavorites}/>
                            <SavedForLaterButton recipe={recipe} savedforlater={savedforlater} setSavedForLater={setSavedForLater}/>
                            {recipe.source_url && (
                                <Button variant="text" href={recipe.source_url} target="_blank" rel="noreferrer" endIcon={<OpenInNewRounded/>}>
                                    Original recipe
                                </Button>
                            )}
                        </div>
                    </div>
                </header>

                <div className="recipe__columns">
                    <section className="well recipe__ingredients" aria-labelledby="ingredients-title">
                        <div className="recipe__label-head">
                            <Typography variant="h2" id="ingredients-title">Ingredients</Typography>
                            <Typography variant="meta" component="span">{ingredientLines.length} items</Typography>
                        </div>
                        <ul>
                            {ingredientLines.map((line, i) => <li key={i}>{line}</li>)}
                        </ul>
                    </section>

                    <section className="recipe__steps" aria-labelledby="steps-title">
                        <Typography variant="h2" id="steps-title" sx={{fontSize: "var(--text-section)"}}>Steps</Typography>
                        <ol>
                            {steps.map((step, i) => <li key={i}>{step}</li>)}
                        </ol>
                        {credit && <Typography variant="meta" component="p" className="recipe__credit">{credit}</Typography>}
                    </section>
                </div>
            </article>
        </main>
    );
}

export default ResultDetailsPage;
