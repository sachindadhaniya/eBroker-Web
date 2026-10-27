import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { useForegroundNotification } from '@/providers/FCMProvider'
const VerticleLayout = dynamic(() => import('@/components/agent-layout/VerticleLayout'), { ssr: false })
const AgentRoot = dynamic(() => import('@/components/agent/AgentRoot'), { ssr: false })

const AgentDashboardPage = () => {
    const [notificationData, setNotificationData] = useState(null)
    useForegroundNotification(setNotificationData)
    return (
        <VerticleLayout>
            <AgentRoot notificationData={notificationData} />
        </VerticleLayout>
    )
}

export default AgentDashboardPage