import React, { Children } from 'react'
import { useAuth } from '../hooks/useAuth'
import Loading from '../../../components/loading/Loading';
import { Navigate } from 'react-router';

const PublicRoute = ({children}) => {
    const {isAuthenticated, loading} = useAuth();

    if(loading){
        return <Loading message='Preparing your experience...'/>
    }

    if(isAuthenticated){
        return <Navigate to="/" replace />
    }
  return children;
}

export default PublicRoute
