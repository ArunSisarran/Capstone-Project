import React,  {useState} from 'react'
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import '../css/Login-SignupForm.css'
import '../components/Navbar'
import {Link,useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {base_url} from '../api/api.js'

function ForgetPassword(){

    const {register, handleSubmit,reset,formState: {errors, isSubmitting},}
     = useForm()
    const navigate = useNavigate();
 
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

        console.log("status:", response.status);
        console.log("response:", data);

        setSuccess(true);
        
        reset();
    } catch (error){
         setError(error.message);
    }finally {
        setLoading(false);
    }
        
    };



    return(
    <div className="page">
        <div className="container">

            <h1>Forget Password</h1>

            <form onSubmit={handleSubmit(onSubmit)}>

                <div className="inputs">
                    <input 
                        type = "email" 
                        placeholder="Enter your email"
                        {...register("email",{
                        required:"Email is required",
                        pattern:{value:/^\S+@\S+\.\S+$/, message:"Invalid email!Please re-enter!"},
                        })}
                    />
                    <EmailIcon className="icons" />
                    <p>{errors.email?.message}</p>
                </div>


                {success && (
                    <p style={{color:"green"}}>If the email is registered, a resent Link has been sent!</p>
                )}
                {error && (
                    <p style={{color:"red"}}>{error}</p>
                )}

                <div className="submit-container">
                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Senting...": "Sent Reset Link"}
                    </button>
                </div>

            </form>

        </div>
    </div>
    );
} 

export default ForgetPassword;