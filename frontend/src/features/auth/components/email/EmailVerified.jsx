import { CircleCheckBig } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router'

const EmailVerified = () => {
    return (
        <div className="email-content">

            <h1>Verification Complete</h1>

            <p>
                Your email has been verified successfully.
                You can now start using Debatrix.
            </p>

            <Link to="/login">

                <button className="email-btn">

                    Continue to Login

                </button>

            </Link>

        </div>
    )
}

export default EmailVerified
