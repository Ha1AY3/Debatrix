import React, { useState } from 'react'
import "../auth.scss"
import "./register.scss"
import { useAuth } from '../../hooks/useAuth'
import Loading from '../../../../components/loading/Loading'
import { CircleCheckBig, CircleX } from 'lucide-react'

const Register = () => {
    const { loading, handleRegister } = useAuth();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);

    if (loading) {
        return <Loading message='Creating your account...' />
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            await handleRegister(username, email, password);
            setSuccess(`We've sent a verification link to ${email}. Please check your inbox and click the link to verify your email.`);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        }
    }
    return (
        <div>
            <main className="auth-page register-page">

                <nav className="auth-navbar">
                    <div className="auth-logo">
                        <img src="/logo.png" alt="Debatrix_logo" className='auth-logo__icon' />
                        <span>
                            DEBATRI<span className="auth-page__logo-x">X</span>
                        </span>
                    </div>

                </nav>

                <section className="auth-container">
                    <div className="auth-card">

                        <div className="auth-branding">
                            <span className="auth-eyebrow">YOUR ARENA AWAITS</span>
                            <h1>JOIN THE BATTLE</h1>
                            <p>CREATE YOUR ACCOUNT <span>✦</span> MAKE YOUR ARGUMENT</p>
                        </div>

                        {success && (
                            <div className="register-success">
                                <div className="register-success__icon">
                                    <CircleCheckBig size={20} />
                                </div>

                                <div className="register-success__content">
                                    <h3>Registration Successful!</h3>
                                    <p>{success}</p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="auth-alert auth-alert--error">
                                <CircleX size={20} />
                                <div>
                                    <h3>Registration Failed</h3>
                                    <p>{error}</p>
                                </div>
                            </div>
                        )}

                        <form className="auth-form" onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label htmlFor="username">USERNAME</label>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                    }}
                                    placeholder="Choose a username"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">EMAIL ADDRESS</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                    }}
                                    placeholder="Enter your email"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">PASSWORD</label>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                    }}
                                    placeholder="Create a password"
                                />
                            </div>

                            <button type="submit" className="auth-submit">
                                CREATE ACCOUNT
                                <span>→</span>
                            </button>

                        </form>

                        <div className="auth-card__footer">
                            <p>Already a debater? <a href="/login"> Sign in</a></p>
                        </div>

                    </div>

                    <div className="auth-footer">
                        CLAUDE VS CHATGPT <span>✦</span> JUDGED BY DEEPSEEK
                    </div>

                </section>

            </main>
        </div>
    )
}

export default Register

