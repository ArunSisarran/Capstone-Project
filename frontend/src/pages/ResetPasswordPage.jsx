import {useState} from 'react'
import {Link, useSearchParams} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import PasswordField from '../components/PasswordField'
import {base_url} from '../api/api.js'
import {errorText, SERVER_DOWN} from '../utils/auth.js'
import '../css/Login-SignupForm.css'

// opened from the emailed link: /reset-password?token=... -Arun
function ResetPassword(){
    const token = useSearchParams()[0].get("token");
    const {register, handleSubmit, formState: {errors, isSubmitting}} = useForm();
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);

    const {ref, ...rest} = register("new_password", {
        required: "Choose a new password",
        minLength: {value: 12, message: "Use at least 12 characters"},
        maxLength: {value: 72, message: "Use 72 characters or fewer"},
    });

    // backend replies 204 with no body -Arun
    const onSubmit = async ({new_password}) => {
        setError("");
        try{
            const response = await fetch(`${base_url}/auth/reset-password`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({token, new_password}),
            });
            if (!response.ok) throw new Error(errorText(await response.json().catch(() => null), "Couldn’t reset your password. Try again."));
            setDone(true);
        }catch(err){
            setError(err instanceof TypeError ? SERVER_DOWN : err.message);
        }
    };

    let content;
    if (!token){
        content = (
            <>
                <Alert severity="error">This link is missing its code. Open the link from the email again, or ask for a new one.</Alert>
                <Button component={Link} to="/forgot-password" size="large" fullWidth>Get a new link</Button>
            </>
        );
    }else if (done){
        content = (
            <>
                <Alert severity="success" role="status">Your password has been reset.</Alert>
                <Button component={Link} to="/login" size="large" fullWidth>Log in</Button>
            </>
        );
    }else{
        content = (
            <form className="auth-form" noValidate onSubmit={handleSubmit(onSubmit)}>
                <PasswordField label="New password" autoComplete="new-password" autoFocus
                    {...rest} inputRef={ref} error={Boolean(errors.new_password)}
                    helperText={errors.new_password?.message || "At least 12 characters"}/>
                {error && <Alert severity="error" role="alert">{error}</Alert>}
                <Button type="submit" size="large" fullWidth disabled={isSubmitting}
                        endIcon={isSubmitting ? <CircularProgress size={18} color="inherit"/> : null}>
                    Reset password
                </Button>
            </form>
        );
    }

    return(
        <main className="auth-page">
            <div className="auth-card">
                <header className="auth-card__head">
                    <Typography variant="h1">Choose a new password</Typography>
                    <Typography color="text.secondary">Pick something you haven’t used here before.</Typography>
                </header>
                {content}
                {!done && <p className="auth-card__alt">Link expired? <Link to="/forgot-password">Get a new one</Link></p>}
            </div>
        </main>
    );
}

export default ResetPassword;
