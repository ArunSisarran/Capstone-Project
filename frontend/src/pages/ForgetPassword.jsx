import   {useState} from 'react'
import '../css/Login-SignupForm.css'
import '../components/Navbar'
import {useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {base_url} from '../api/api.js'
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

function ForgetPassword(){

    const {register, handleSubmit,reset,formState: {errors, isSubmitting},}
     = useForm()
    const navigate = useNavigate();
 
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

        const field = (name, rules) => {
        const {ref, ...rest} = register(name, rules);
        return {...rest, inputRef: ref, error: Boolean(errors[name]), helperText: errors[name]?.message};
    };

    //calling api from frontend for login
    const onSubmit = async(emailData) => {

    try {
        setLoading(true);

        const response = await fetch (
            `${base_url}/auth/forgot-password`,
            {
            method : "POST",
            headers:{
                "Content-Type":"application/json",
            },
            body: JSON.stringify(emailData),
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.detail||"Failed!");
            
        }

        setSuccess(true);
        
        reset();
    } catch (error){
         setError(error.message);
    }finally {
        setLoading(false);
    }
        
    };



    return(
        <main className="auth-page">
            <div className="auth-card">
                <header className="auth-card__head">
                    <Typography variant="h1">Forget Password</Typography>
                    <Typography color="text.secondary">Forget your password? Please enter your email and we will sent you the reset password link!</Typography>                   
                </header>


                <form className="auth-form" noValidate onSubmit={handleSubmit(onSubmit)}>
                    <TextField label="Email" type="email" autoComplete="email" fullWidth
                        {...field("email", {
                            required: "Enter your email",
                            pattern: {value: /^\S+@\S+\.\S+$/, message: "Enter a valid email, like you@example.com"},
                        })}/>
                    {error && <Alert severity="error" role="alert">{error}</Alert>}
                    {success && <Alert severity="success" role="alert">If that email is registered, a reset link has been sent.</Alert>}

                    <Button type="submit" size="large" fullWidth disabled={isSubmitting}
                            endIcon={isSubmitting ? <CircularProgress size={18} color="inherit"/> : null}>
                        Sent Reset Link
                    </Button>
                </form>

        </div>
    </main>
    );
} 

export default ForgetPassword;