import React from 'react'
import "./pageBackground.scss"

const PageBackground = ({ children }) => {
    return (
        <div className="page-background">
            <div className="page-background__waves">
                <span className="wave wave--gold"></span>
                <span className="wave wave--teal"></span>
                <span className="wave wave--deep"></span>
            </div>

            <div className="page-background__wave-lines" aria-hidden="true">
                <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
                    <path d="M-100 300 C250 100 450 500 800 260 S1250 100 1540 280" />
                    <path d="M-100 500 C250 300 450 700 800 460 S1250 300 1540 480" />
                </svg>
            </div>

            <div className="page-background__content">
                {children}
            </div>
        </div>
    )
}

export default PageBackground
