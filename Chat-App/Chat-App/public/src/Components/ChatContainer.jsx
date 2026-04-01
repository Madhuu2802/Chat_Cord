import React,{useState,useEffect, useRef} from 'react'
import styled from 'styled-components'
import Logout from './Logout'
import ChatInput from './ChatInput'
import Messages from './Messages'
 import axios from 'axios'
import { getAllMessages, sendMessages } from '../Utils/APIRoutes'
import {v4 as uuidv4} from 'uuid'
import TypingIndication from './TypingIndication'
function ChatContainer({currentChat,currentUser,socket}) {
  
  const scrollRef=useRef()
    const [messages,setMessages]=useState([])
   const [arrivalsMessage,setArrivalMessage]=useState(null)
   const [isOnline,setIsOnline] = useState();
   const [isTyping,setIsTyping] = useState(false);
   useEffect(()=>{
    if(currentChat&&socket.current){
        socket.current.emit("check-online",currentChat._id,(online)=>{
          setIsOnline(online)
        })
    }
    },[currentChat])
    useEffect(() => {
    if (socket.current) {
        socket.current.on("typing", ({ from }) => {
            if (currentChat._id === from) setIsTyping(true);
        });
        socket.current.on("stop-typing", ({ from }) => {
            if (currentChat._id === from) setIsTyping(false);
        });
    }
}, [currentChat]);
    const handleSendMsg=async (msg)=>{
        await axios.post(sendMessages,{
            from:currentUser._id,
            to:currentChat._id,
            message:msg
        })
        socket.current.emit('send-msg',{
          from:currentUser._id,
          to:currentChat._id,
          message:msg,
        })
        const msgs=[...messages];
        msgs.push({fromSelf:true,message:msg});
        setMessages(msgs)
    }
  useEffect(()=>{
    if(socket.current){
      socket.current.on("msg-receive",(msg)=>{
        setArrivalMessage({fromSelf:false,message:msg})
      })
    }
  },[])
  useEffect(()=>{
    arrivalsMessage &&setMessages(prev=>[...prev,arrivalsMessage]);
  },[arrivalsMessage])
  useEffect(()=>{
    scrollRef.current?.scrollIntoView({behaviour:"smooth"})
  },[messages])
        useEffect(()=>{
          if(currentChat){
            (async function getMsgall(){
                const response=await axios.post(getAllMessages,{
                    from:currentUser._id,
                    to:currentChat._id
                })
                setMessages(response.data)
            })()}
        },[currentChat])
     
       
  return (
    <>
    {currentChat &&(
        <Container>
        <div className="chat-header">
            <div className="user-details">
                <div className="avatar">
                <img src={`${currentChat.avatarImage}`} alt="avatar"/>
                </div>
                <div className="username">
                    <h3>{currentChat.username}</h3>
                  <span style={{color: isOnline ? "lightgreen" : "gray", fontSize: "0.8rem"}}>
                    {isOnline ? "Online" : "Offline"}</span>

                </div>
                <Logout/>
            </div>
            
        </div>
     <div className="chat-messages">
        {
            messages.map((message)=>{
                return(
                    <div ref={scrollRef} key={uuidv4()}>
                        <div className={`message ${message.fromSelf?"sended":"received"}`}>
                            <div className="content">
                                <p>
                                    {message.message}
                                </p>
                            </div>
                        </div>
                    </div>
                         
                )
            })
        }
         {isTyping && <TypingIndication/>}
     </div>
       <ChatInput handleSendMsg={handleSendMsg} socket={socket} currentChat={currentChat} currentUser={currentUser}/>
    </Container>
    )}
    </>
  )
}
const Container=styled.div`
display: grid;
  grid-template-rows: 10% 80% 10%;
  gap: 0.1rem;
  overflow: hidden;
  @media screen and (min-width: 720px) and (max-width: 1080px) {
    grid-template-rows: 15% 70% 15%;
  }
  .chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem;
    .user-details {
      display: flex;
      align-items: center;
      gap: 1rem;
      .avatar {
        img {
          height: 3rem;
        }
      }
      .username {
      display:flex;
      flex-direction:column;
        h3 {
          
          color: white;
        }
      }
    }
  }
  .chat-messages {
    padding: 1rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow: auto;
    &::-webkit-scrollbar {
      width: 0.1rem;
}
      &::-webkit-scrollbar-thumb {
        background-color: #ffffff39;
        width: 0.1rem;
        border-radius: 1rem;
      }
    
    .message {
      display: flex;
      align-items: center;
      .content {
        max-width: 40%;
        overflow-wrap: break-word;
        padding: 1rem;
        font-size: 1.1rem;
        border-radius: 1rem;
        color: #d1d1d1;
        @media screen and (min-width: 720px) and (max-width: 1080px) {
          max-width: 70%;
        }
      }
    }
    .sended {
      justify-content: flex-end;
      .content {
        background-color: #4f04ff21;
      }
    }
    .recieved {
      justify-content: flex-start;
      .content {
        background-color: #9900ff20;
      }
    }
  }
`
export default ChatContainer