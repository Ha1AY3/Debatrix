import React from 'react'
import "./setupMatch.scss"
import PageBackground from '../../components/common/pageBackground/PageBackground'
import SetupHeader from '../../components/setup/setupHeader/SetupHeader'
import TopicInput from '../../components/setup/topicInput/TopicInput'
import PersonalitySelector from '../../components/setup/personalitySelector/PersonalitySelector'

const SetupMatch = () => {
    return (
        <PageBackground>
            <div className='setup-match-page'>
                <SetupHeader title="SETUP MATCH" activeStep="Setup"/>

                <div className="setup-match-page__form">
                    <TopicInput />
                </div>

                <PersonalitySelector />
            </div>
        </PageBackground>
    )
}

export default SetupMatch
