import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth';
import EmailVerificationFailed from '../../components/email/EmailVerificationFailed';
import EmailVerifying from '../../components/email/EmailVerifying';
import EmailVerified from '../../components/email/EmailVerified';
import "./verifyEmail.scss"

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const { handleEmailVerification } = useAuth();

    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!token) {
            setLoading(false);
            setError(true);

            return;
        }

        async function verifyUserEmail(token) {
            try {
                await handleEmailVerification(token);
                setLoading(false);
                setSuccess(true);
            } catch (err) {
                console.error("Email verification failed: ", err);
                setLoading(false);
                setError(true);
            }
        }

        verifyUserEmail(token);
    }, [token, handleEmailVerification]);
    return (
        <div className='email-container'>
            <div className='email-card'>
                {error && <EmailVerificationFailed />}

                {loading && <EmailVerifying />}

                {success && <EmailVerified />}
            </div>
        </div>
    )
}

export default VerifyEmail
