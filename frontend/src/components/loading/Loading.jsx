import React from 'react'
import "./loading.scss";

const Loading = ({ message = "Preparing your arena..." }) => {
    return (
        <div className="loading-page">
            <div className="loading-content">
                <div className="loading-spinner">
                    <div className="spinner-inner"></div>
                </div>

                <h1>DEBATRIX</h1>

                <p>{message}</p>

                <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    )
}

export default Loading
