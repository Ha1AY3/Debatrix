import React from 'react'
import {BrowserRouter, Route, Routes} from "react-router"
import Register from './features/auth/pages/register/Register'
import Login from './features/auth/pages/login/Login'
import VerifyEmail from './features/auth/pages/verifyEmail/VerifyEmail'
import PublicRoute from './features/auth/components/PublicRoute'
import Protected from './features/auth/components/Protected'
import Home from './features/debate/pages/home/Home'
import Navbar from './features/debate/components/common/navbar/Navbar'
import SetupMatch from './features/debate/pages/setupMatch/SetupMatch'
import LiveDebate from './features/debate/pages/liveDebate/LiveDebate'
import Verdict from './features/debate/pages/verdict/Verdict'
import AfterMath from './features/debate/pages/afterMath/AfterMath'
import MatchHistory from './features/debate/pages/matchHistory/MatchHistory'
import SavedMatch from './features/debate/pages/savedMatch/SavedMatch'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

        <Route path="/verify-email" element={<VerifyEmail />} />

        <Route path="/" element={<Protected><><Navbar /><Home /></></Protected>} />

        <Route path="/setup-match" element={<Protected><><Navbar /><SetupMatch /></></Protected>} />

        <Route path="/debate" element={<Protected><><Navbar /><LiveDebate /></></Protected>} />

        <Route path="/verdict" element={<Protected><><Navbar /><Verdict /></></Protected>} />

        <Route path="/aftermath" element={<Protected><><Navbar /><AfterMath /></></Protected>} />

        <Route path="/history" element={<Protected><><Navbar /><MatchHistory /></></Protected>} />

        <Route path="/history/:matchId" element={<Protected><><Navbar /><SavedMatch /></></Protected>} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
