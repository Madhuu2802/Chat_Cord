import React from 'react'
import styled from 'styled-components'

function TypingIndication() {
  return (
    <Container>
      <span></span>
      <span></span>
      <span></span>
    </Container>
  )
}

const Container = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  margin-top: 2px;

  span {
    width: 10px;
    height: 10px;
    background-color: white;
    border-radius: 50%;
    display: inline-block;
    animation: bounce 1.2s infinite ease-in-out;
  }

  span:nth-child(1) {
    animation-delay: 0s;
  }
  span:nth-child(2) {
    animation-delay: 0.1s;
  }
  span:nth-child(3) {
    animation-delay: 0.2s;
  }

  @keyframes bounce {
    0%, 80%, 100% {
      transform: scale(0);
    }
    40% {
      transform: scale(1);
    }
  }
`

export default TypingIndication
