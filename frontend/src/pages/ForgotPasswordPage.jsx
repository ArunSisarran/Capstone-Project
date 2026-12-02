import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import {base_url} from '../api/api.js'
import {errorText, SERVER_DOWN} from '../utils/auth.js'
import '../css/Login-SignupForm.css'

function ForgotPassword(){
    const {register, handleSubmit, formState: {errors, isSubmitting}} = useForm();
    const [error, setError] = useState("");
    const [sentTo, setSentTo] = useState("");

    const {ref, ...rest} = register("email", {
        required: "Enter your email",
        pattern: {value: /^\S+@\S+\.\S+$/, message: "Enter a valid email, like you@example.com"},
    });

    // the backend answers the same whether or not the email has an account -Arun
    const onSubmit = async ({email}) => {
        setError("");
        try{
            const response = await fetch(`${base_url}/auth/forgot-password`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({email}),
            });
            if (response.status === 429) throw new Error("You’ve asked for a lot of links. Wait a minute, then try again.");
            if (!response.ok) throw new Error(errorText(await response.json().catch(() => null), "Couldn’t send the link. Try again."));
            setSentTo(email);
        }catch(err){
            setError(err instanceof TypeError ? SERVER_DOWN : err.message);
        }
    };

    return(
        <main className="auth-page">
            <div className="auth-card">
                <header className="auth-card__head">
                    <Typography variant="h1">Forgot password</Typography>
                    <Typography color="text.secondary">Enter your email and we’ll send you a link to choose a new password.</Typography>
                </header>

                <form className="auth-form" noValidate onSubmit={handleSubmit(onSubmit)}>
                    <TextField label="Email" type="email" autoComplete="email" fullWidth
                        {...rest} inputRef={ref} error={Boolean(errors.email)} helperText={errors.email?.message}/>
                    {error && <Alert severity="error" role="alert">{error}</Alert>}
                    {sentTo && (
                        <Alert severity="success" role="status">
                            If {sentTo} has an account, a reset link is on its way. It works once and expires in 30 minutes.
                        </Alert>
                    )}
                    <Button type="submit" size="large" fullWidth disabled={isSubmitting}
                            endIcon={isSubmitting ? <CircularProgress size={18} color="inherit"/> : null}>
                        {sentTo ? "Send another link" : "Send reset link"}
                    </Button>
                </form>

                <p className="auth-card__alt">Remembered it? <Link to="/login">Log in</Link></p>
            </div>
        </main>
    );
}

export default ForgotPassword;
