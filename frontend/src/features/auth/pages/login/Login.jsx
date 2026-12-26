import React, { useState } from 'react'
import "../auth.scss"
import "./login.scss"
import { useAuth } from '../../hooks/useAuth'
import Loading from '../../../../components/loading/Loading'
import { useNavigate } from 'react-router'
import { CircleX } from 'lucide-react'

const Login = () => {
    const { loading, handleLogin, handleGetMe } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    if (loading) {
        return <Loading message="Signing you in..." />;
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            await handleLogin(email, password);
            await handleGetMe();
            navigate("/");
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        }
    }


    return (
        <main className="auth-page login-page">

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
                        <span className="auth-eyebrow">THE AI DEBATE GAME</span>
                        <h1>ENTER THE ARENA</h1>
                        <p>CLAUDE VS CHATGPT <span>✦</span> JUDGED BY DEEPSEEK</p>
                    </div>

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
                                placeholder="Enter your password"
                            />
                        </div>

                        <button type="submit" className="auth-submit">
                            ENTER THE ARENA
                            <span>→</span>
                        </button>

                    </form>

                    <div className="auth-card__footer">
                        <p>
                            New to Debatrix?
                            <a href="/register"> Create an account</a>
                        </p>
                    </div>

                </div>

                <div className="auth-footer">
                    TWO MINDS. ONE VERDICT. ONE WINNER.
                </div>

            </section>

        </main>
    )
}

export default Login