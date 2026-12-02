import React,  {useState} from 'react'
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import '../css/Login-SignupForm.css'
import '../components/Navbar'
import {Link,useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {base_url} from '../api/api.js'

function ChangePassword(){

    const {register, handleSubmit,reset,formState:{errors,isSubmitting}}
     = useForm();

    
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    //calling api from frontend for login
    const onSubmit = async(passwordData) => {

    console.log("Form Data:",passwordData);

    const savedToken = localStorage.getItem("token")

    try{
        setLoading(true);

        const response = await fetch (
            `${base_url}/users/me/password`,
            {
            method : "PUT",
            headers:{
                "Content-Type":"application/json",
                Authorization: `Bearer ${savedToken}`,
            },
            body: JSON.stringify(passwordData),
        });  

        //unexpected JSON
        const text = await response.text();

        const result = text ? JSON.parse(text):{};

        console.log("Status:", response.status);
        console.log("Backend Error:", result);

        if(!response.ok){
            throw new Error(result.detail||"Failed to change password");
        }

      setSuccess(true);
      reset();

    } catch (error){
         setError(error.message);
    }finally{
        setLoading(false);
    }

    
    };



    return(
    <div className="page">
        <div className="container">

            <h1>Change Password</h1>

            <form onSubmit={handleSubmit(onSubmit)}>

                <div className="inputs">
                    <input 
                        type = "password" 
                        placeholder="Enter Current Password"
                        {...register("current_password",{
                        required:"Current Password is required",
                        })}
                    />
                    {/*<EmailIcon className="icons" />*/}
                    <p>{errors.password?.message}</p>
                </div>

                <div className="inputs">
                    <input 
                        type = "password" 
                        placeholder="Enter New Password"                          
                        {...register("new_password",{
                            required:"Password is required",
                            minLength:{value: 8, message:"Must be 8 characters"},
                            pattern:{message:"Invalid password.Please re-enter!"},
                        })}
                    />
                    {/*<LockIcon className="icons" />*/}
                    <p>{errors.password?.message}</p>
                </div>


                {success && (
                    <p style={{color:"green"}}> Change password successful!</p>
                )}
                {error && (
                    <p style={{color:"red"}}>{error}</p>
                )}

                <div className="submit-container">
                    <button type="submit" diabled={isSubmitting}>
                     {isSubmitting ? "Updating Password..." : " Update Password"}  
                    </button>
                </div>

            </form>

        </div>
    </div>
    );
} 

export default ChangePassword;