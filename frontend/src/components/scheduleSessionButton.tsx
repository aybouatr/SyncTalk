import { type partnerDTO } from "../types/partnerDTO";
import { useState } from "react";
import  ScheduleModal from './ScheduleModal';
import type { LucideIcon } from "lucide-react";
import { createSession } from "../services/sessions.API";
import { useQueryClient } from "@tanstack/react-query";

export function ScheduleSessionButton({ partner, Icon, children}: { partner: partnerDTO, Icon: LucideIcon, children: string}) {
    const [schedulePartner, setSchedulePartner] = useState<string | null>(null)
    const queryClient = useQueryClient()

    return (
        <>
            <button
                type="button"
                onClick={() => setSchedulePartner(partner.userName)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 transition-colors duration-200 hover:bg-indigo-50"
            >
                <Icon className="size-4" aria-hidden="true" />
                {children}
            </button>

            {schedulePartner && (
                <ScheduleModal
                    partner={schedulePartner}
                    onClose={() => setSchedulePartner(null)}
                    onSubmit={({ startAtISO }) => {
                        createSession(partner.userId, startAtISO)
                            .then(() => {
                                queryClient.invalidateQueries({ queryKey: ['session'] })
                                queryClient.invalidateQueries({ queryKey: ['sessionStats'] })
                            })
                            .catch((error) => console.error('Failed to create session:', error))
                        setSchedulePartner(null)
                    }}

                />
            )}
        </>
    );
}
