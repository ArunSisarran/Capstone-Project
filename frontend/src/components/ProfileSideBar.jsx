import React,{useState,useEffect} from 'react'
import '../css/Profile.css'
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import {useNavigate} from 'react-router-dom';
import Divider from '@mui/material/Divider';
import {useAuth} from '../context/AuthContext'
import {base_url} from '../api/api.js'

function ProfileSideBar(){

    const {user, isLoggedIn,loading} = useAuth();
     if (loading) return <p>Loading...</p>;

    const [edit, setEdit] = useState(false);
    const [email,setNewEmail] = useState("");

   const handleSaved = async() => {

    const savedToken = localStorage.getItem("token")

    try{

        const response = await fetch (
            `${base_url}/users/me`,
            {
            method : "PATCH",
            headers:{
                "Content-Type":"application/json",
                Authorization: `Bearer ${savedToken}`,
            },
             body: JSON.stringify({email:email}),
        });  

        const data = await response.json();

        if(!response.ok){
            throw new Error("Failed to change password");
        }
    
    setNewEmail(data.email);
    setEdit(false);

    } catch (error){
        console.error(error.message);
    }

    
    };    

    //navigate to other pages
    const navigate = useNavigate();

    const handleHistoryPage = () => {
        navigate("/profile")
    };

    const handleFavoritePage = () =>{
        navigate("/favorite")
    };

    const handleSavedForLaterPage = () =>{
        navigate("/savedforlater")
    };
    

    const handleChangePassword = () =>{
        navigate("/changepassword")
    }



    return (
        <>

            <div className = "user-profile">
                <div className="profile-pic">
                
                <input 
                    id = "portrait-upload" 
                    type ="file" 
                    accept="image/*"
                    disabled
                />

                <label htmlFor="portrait-upload">
                    <AccountCircleIcon sx={{
                            fontSize:100,
                            borderRadius:'5px',
                    }} />
                </label>

               
                    <div className="profile-content">
                    
                        {
                            isLoggedIn ? (
                                
                                    edit?(
                                        <>
                                        <input 
                                            value = {email}
                                            onChange = {(e)=>setNewEmail(e.target.value)}
                                        />
                                        <button onClick = {handleSaved}>Save</button>
                                        <button onClick = {()=>setEdit(false)}>Cancel</button>
                                        </>
                                    ):(
                                        <>
                                        <button onClick={()=>setEdit(true)}>Edit</button>
                                        <h3>{user?.email}</h3>                            
                                        </>
                                    )
                                
                            ):(
                                <h3>Please Login</h3>
                            )
                        }
                    
                        
                        <span className="change-password">
                        <button onClick = {handleChangePassword}>Change Password</button>
                        </span>
                    </div>

                 </div>

                <Divider flexItem sx={{backgroundColor:"rgb(89,54,45)"}} /> 

                <span className = "buttons">
                <button onClick = {handleHistoryPage}> History </button>
                <button onClick = {handleFavoritePage}> Favorites </button>
                <button onClick = {handleSavedForLaterPage}>Saved For Later </button>
                </span>
                
            </div>
        </>
    )
}

export default ProfileSideBar;