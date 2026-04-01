import React,{useState,useEffect} from 'react'
import axios from 'axios'
import styled from 'styled-components'
import {useNavigate} from 'react-router-dom';
import Contact from '../Components/Contact';
import { allUsersRoute,host } from '../Utils/APIRoutes';
import Welcome from '../Components/Welcome';
import ChatContainer from '../Components/ChatContainer';
import {io} from "socket.io-client"
import { useRef } from 'react';
function Chat() {
  const socket=useRef();
  const [contacts,setContacts]=useState([]);
  const [currentUser,setCurrentUser]=useState(undefined);
  const [currentChat,setCurrentChat]=useState(undefined)
  const [isLoaded,setIsLoaded]=useState(false);
  const navigate=useNavigate()
  useEffect(()=>{
    (async function current(){
      if(!localStorage.getItem("chat-app-user")){
        navigate('/login')
      }
      else{
        setCurrentUser(JSON.parse(localStorage.getItem("chat-app-user")));
        setIsLoaded(true);
      }
    })();
  },[])
  useEffect(()=>{
    if(currentUser){
      socket.current=io(host);
      socket.current.emit("add-user",currentUser._id)
    }
  },[currentUser])
  useEffect(()=>{
    (async function setcontacts(){
      if(currentUser){
        if(currentUser.isAvatarImageSet){
          const data=await axios.get(`${allUsersRoute}/${currentUser._id}`);
          setContacts(data.data);
          console.log(data)
        }
        else{
          navigate('/setAvatar')
        }
      }
    })()
  },[currentUser])
  const handleChange=(chat)=>{
    setCurrentChat(chat);
  }
  return (
    <Container>
      <div className="container">
    <Contact contacts={contacts} currentUser={currentUser} changeChat={handleChange}/>
    {isLoaded && currentChat===undefined ?(<Welcome currentUser={currentUser}/>):(<ChatContainer currentChat={currentChat} currentUser={currentUser} socket={socket}/>)}
      </div>
      
      </Container>
  )
}
const Container=styled.div`
height:100vh;
width:100vw;
display:flex;
justify-content:center;
align-items:center;
gap:1rem;
flex-direction:columns;
background-color:#131324;
.container{
height:85vh;
width:85vw;
display:grid;
grid-template-columns:25% 75%;
background-color:#00000076;
@media screen and (min-width:720px) and (max-width:1000px){
grid-template-columns:35% 65%;
}
}
`
export default Chat