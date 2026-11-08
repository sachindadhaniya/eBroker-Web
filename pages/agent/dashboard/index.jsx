"use client";
import React, { useState } from 'react';
import MetaData from '@/components/meta/MetaData';
import VerticleLayout from '@/components/agent-layout/VerticleLayout';
import NewAgentDashboard from '@/components/agent/NewAgentDashboard';

export default function AgentDashboard() {
  return (
    <div>
      <MetaData 
        title="Agent CRM Portal | Square29" 
        description="Manage personal property listings, appointment slots, customer leads, and watermark branding." 
      />
      <VerticleLayout>
        <NewAgentDashboard />
      </VerticleLayout>
    </div>
  );
}
