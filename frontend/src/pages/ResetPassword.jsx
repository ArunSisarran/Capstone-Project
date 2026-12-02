import React,  {useState} from 'react'
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import '../css/Login-SignupForm.css'
import '../components/Navbar'
import {Link,useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {base_url} from '../api/api.js'
import {useAuth} from '../context/AuthContext'
import {useSearchParams} from 'react-router-dom'

function ResetPassword(){

    const {register, handleSubmit,reset,formState: {errors,isSubmitting},}
     = useForm()

    const [searchParams] = useSearchParams();

    //get token from URL
    const token = searchParams.get("token");

    const navigate = useNavigate();
    
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [loading,setLoading] = useState(false);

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
            //navigate("/login")
            reset();
        }

        const result = await response.json();
        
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
    <div className="page">
        <div className="container">

            <h1>Reset Password</h1>

            <form onSubmit={handleSubmit(onSubmit)}>

                <div className="inputs">
                    <input 
                        type = "password" 
                        placeholder="New Password"                        
                        {...register("new_password",{
                            required:"Password is required",
                            minLength:{value: 8, message:"Must be 8 characters"},
                            pattern:{message:"Invalid password.Please re-enter!"},
                        })}
                    />
                    <LockIcon className="icons" />
                    <p>{errors.password?.message}</p>
                </div>


                {success && (
                    <p style={{color:"green"}}> Reset Password successfully!</p>
                )}

                {error && (
                    <p style={{color:"red"}}> {error}</p>
                )}

                <div className="submit-container">
                    <button type="submit" diabled={isSubmitting}>
                        {isSubmitting ? "Reseting...":"Reset Password"}
                    </button>
                </div>

            </form>

        </div>
    </div>
    );
} 

export default ResetPassword;