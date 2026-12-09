import { useEffect, useState } from 'react'
import './App.css'
import {BrowserRouter, Routes,Route,Navigate} from 'react-router-dom'
import HomePage from './pages/HomePage'
import ResultPage from './pages/ResultPage'
import ResultDetailsPage from './pages/ResultDetailsPage'
import Signup from './pages/SignupForm'
import Login from './pages/LoginForm'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'
import FavoritePage from './components/FavoritePage'
import SavedForLaterPage from './components/SavedForLaterPage' 
import ChangePassword from './pages/ChangePasswordPage'
import ChangeEmail from './pages/ChangeEmailPage'
import ForgotPassword from './pages/ForgotPasswordPage'
import ResetPassword from './pages/ResetPasswordPage'

import ProtectedRoute from './components/ProtectedRoute'
import {useAuth} from './context/AuthContext'
import {base_url} from './api/api.js'

function App() {
  ///Uses Prop to store states
  const [history, setHistory] = useState([]);
  const [favorites,setFavorites] = useState([]);
  const [savedforlater, setSavedForLater] = useState([]);

  const [result,setResult] = useState([]);
  const {token} = useAuth();

  // hearts and bookmarks need the server lists on every page, not only after opening favorites -Arun
  useEffect(() => {
    if (!token) return;
    let live = true;
    for (const [kind, setList] of [["favorite", setFavorites], ["saved", setSavedForLater]]){
      fetch(`${base_url}/saved-recipes?kind=${kind}&skip=0&limit=100`, {headers: {Authorization: `Bearer ${token}`}})
        .then((res) => res.ok ? res.json() : Promise.reject(res.status))
        .then((list) => { if (live) setList(list); })
        .catch(() => {});
    }
    // logout or a new login drops the old user's lists -Arun
    return () => { live = false; setFavorites([]); setSavedForLater([]); };
  }, [token]);

//sconst [token,setToken] = useState(null);

  return(
    <>
    <BrowserRouter>
      <Navbar/>

      <Routes>
          <Route path="/" element = {<HomePage />} />

          <Route path="/result" 
                 element = {<ResultPage
                            history={history}
                            setHistory={setHistory} 
                            favorites={favorites}
                            setFavorites={setFavorites}
                            savedforlater = {savedforlater}
                            setSavedForLater = {setSavedForLater}
                            result = {result}
                            setResult = {setResult}
                            />} 
                
          />

          <Route path="/result/:id"
                 element={<ResultDetailsPage
                            result = {result}
                            favorites = {favorites}
                            setFavorites = {setFavorites}
                            savedforlater = {savedforlater}
                            setSavedForLater = {setSavedForLater}
                            />} />

          <Route path="/login" element = {<Login />} />

          <Route path="/signup" element = {<Signup />} />

          <Route path="/forgot-password" element={<ForgotPassword/>} />

          <Route path="/reset-password" element={<ResetPassword/>} />

          <Route path="/profile" 
                 element = {<Profile
                            history={history} 
                            setHistory={setHistory}
                            favorites={favorites}
                            setFavorites={setFavorites}
                            savedforlater = {savedforlater}
                            setSavedForLater = {setSavedForLater}
                            />} 
            />


          {/*Wrap protected routes */} 
                  
          <Route element = {<ProtectedRoute />}>

          <Route path = "/favorite"
                 element = {<FavoritePage 
                            history={history} 
                            setHistory={setHistory}
                            favorites = {favorites} 
                            setFavorites = {setFavorites} 
                            savedforlater = {savedforlater} 
                            setSavedForLater = {setSavedForLater}
                            />} 
            />

            <Route path = "/savedforlater" 
                  element ={<SavedForLaterPage
                            history={history} 
                            setHistory={setHistory} 
                            favorites = {favorites} 
                            setFavorites = {setFavorites} 
                            savedforlater = {savedforlater} 
                            setSavedForLater = {setSavedForLater} 
                            />}  
              />

              <Route path = "/changepassword"
                element = {<ChangePassword />}
                />

              <Route path = "/changeemail"
                element = {<ChangeEmail />}
                />

                </Route>

          <Route path="*" element={<Navigate to="/" replace/>} />

      </Routes>
    </BrowserRouter>
    </>
  );
}

export default App;
