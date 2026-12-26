import React from 'react'
import { useAuth } from '../hooks/useAuth'
import Loading from '../../../components/loading/Loading';
import { Navigate } from 'react-router';

const Protected = ({children}) => {
    const {loading, isAuthenticated} = useAuth();

    if(loading){
        return <Loading message='Verifying your access...'/>
    }

    if(!isAuthenticated){
        return <Navigate to="/login" replace/>
    }
  return children;
}

export default Protected
