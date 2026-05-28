import React, { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AdmissionProgramManager } from "./AdmissionProgramManager";
import { AdmissionMajorManager } from "./AdmissionMajorManager";
import { RegistrationManager } from "./RegistrationManager";
import { GraduationCap, FolderTree, ClipboardList } from "lucide-react";

interface Props {
  userRole?: string;
  initialProgramsWithCounts: any[];
  initialProgramsList: any[];
  initialRegistrations: any;
}

export function AdmissionTabsManager({
  userRole = "viewer",
  initialProgramsWithCounts,
  initialProgramsList,
  initialRegistrations,
}: Props) {
  const [activeTab, setActiveTab] = useState("programs");

  // Sync tab with URL parameter on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab && ["programs", "majors", "registrations"].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

  // Update URL search parameter when tab changes
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", newTab);
    // Clear status filter if switching away from registrations
    if (newTab !== "registrations") {
      params.delete("status");
    }
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState(null, "", newUrl);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:w-[500px] bg-slate-100 p-1 rounded-xl">
          <TabsTrigger
            value="programs"
            className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-900 data-[state=active]:shadow-sm transition-all font-semibold text-xs md:text-sm py-2"
          >
            <GraduationCap className="w-4 h-4 text-slate-500 group-data-[state=active]:text-blue-900" />
            <span>Program</span>
          </TabsTrigger>
          <TabsTrigger
            value="majors"
            className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-900 data-[state=active]:shadow-sm transition-all font-semibold text-xs md:text-sm py-2"
          >
            <FolderTree className="w-4 h-4 text-slate-500 group-data-[state=active]:text-blue-900" />
            <span>Jurusan</span>
          </TabsTrigger>
          <TabsTrigger
            value="registrations"
            className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-900 data-[state=active]:shadow-sm transition-all font-semibold text-xs md:text-sm py-2"
          >
            <ClipboardList className="w-4 h-4 text-slate-500 group-data-[state=active]:text-blue-900" />
            <span>Pendaftar</span>
          </TabsTrigger>
        </TabsList>

        <div className="mt-6 focus-visible:outline-none">
          <TabsContent value="programs" className="focus-visible:outline-none">
            <AdmissionProgramManager
              initialData={initialProgramsWithCounts}
              userRole={userRole}
            />
          </TabsContent>

          <TabsContent value="majors" className="focus-visible:outline-none">
            <AdmissionMajorManager
              initialPrograms={initialProgramsList}
              userRole={userRole}
            />
          </TabsContent>

          <TabsContent value="registrations" className="focus-visible:outline-none">
            <RegistrationManager
              initialData={initialRegistrations}
              initialPrograms={initialProgramsList}
              userRole={userRole}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
