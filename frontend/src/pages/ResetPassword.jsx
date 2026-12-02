import {useState} from 'react'
import '../css/Login-SignupForm.css'
import '../components/Navbar'
import {useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {base_url} from '../api/api.js'
import {useSearchParams} from 'react-router-dom'
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

function ResetPassword(){

    const {register, handleSubmit,reset,formState: {errors,isSubmitting},}
     = useForm()

    const [searchParams] = useSearchParams();

    //get token from URL
    const token = searchParams.get("token");

    
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [loading,setLoading] = useState(false);

    
        const field = (name, rules) => {
        const {ref, ...rest} = register(name, rules);
        return {...rest, inputRef: ref, error: Boolean(errors[name]), helperText: errors[name]?.message};
    };


    //calling api from frontend for login
    const onSubmit = async(data) => {

        if(!token){
            alert("Invaild or missing reset token");
            return;
        }

        const passwordData = {
            token: token,
            new_password:data.new_password
        }
    try {
        setLoading(true);

        const response = await fetch (
            `${base_url}/auth/reset-password`,
            {
            method : "POST",
            headers:{
                "Content-Type":"application/json",
            },
            body: JSON.stringify(passwordData),
        });

        //if status is 204 no content
        if(response.status === 204){
            setSuccess(true);
            reset();
        }

        //unexpected end of JSON input
        const text = await response.text();

        const result = text ? JSON.parse(text):{};
        
        if(!response.ok){
            throw new Error(result.detail||"Reset Password Failed!");
            
        }


    } catch (error){
         setError(error.message);
    }finally{
        setLoading(false);
    }
        
    };



    return(
        <main className="auth-page">
            <div className="auth-card">
                <header className="auth-card__head">
                    <Typography variant="h1">Reset Password</Typography>
                    <Typography color="text.secondary">Set a new password.</Typography> 
                </header>
                
                
            <form className="auth-form" noValidate onSubmit={handleSubmit(onSubmit)}>
                <TextField label="password" type="password" autoComplete="password" fullWidth
                    {...field("new_password", {
                        required: "Enter your new password",
                        minLength:{value: 8, message:"Must be 8 characters"},
                        pattern:{message:"Invalid password.Please re-enter!"},
                    })}/>
                {error && <Alert severity="error" role="alert">{error}</Alert>}
                {success && <Alert severity="success" role="alert"> Reset Password Successfully!</Alert>}

                <Button type="submit" size="large" fullWidth disabled={isSubmitting}
                        endIcon={isSubmitting ? <CircularProgress size={18} color="inherit"/> : null}>
                    Reset Password
                </Button>
            </form>

        </div>
    </main>
    );
} 

export default ResetPassword;