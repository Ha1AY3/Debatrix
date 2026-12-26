import { LoaderCircle } from 'lucide-react'
import React from 'react'

const EmailVerifying = () => {
  return (
    <div className="email-content">

      <LoaderCircle className="loader-icon" />

      <h1>Email Verification</h1>

      <p>
        Debatrix is verifying your email.
        This usually takes only a few seconds.
      </p>

    </div>
  )
}

export default EmailVerifying
