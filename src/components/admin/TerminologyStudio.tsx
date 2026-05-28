import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, RefreshCw } from "lucide-react";
import { type TerminologyData, defaultTerminology, getSchoolTerminology } from "@/lib/terminology";

interface TerminologyStudioProps {
  data: Record<string, any>;
  updateField: (key: string, value: any) => void;
}

export function TerminologyStudio({ data, updateField }: TerminologyStudioProps) {
  // Extract terminology from data, or fallback to default
  let terminology: TerminologyData;
  if (data.terminology) {
    // data.terminology may be an object already or a string; normalize it
    const termStr = typeof data.terminology === 'string'
      ? data.terminology
      : JSON.stringify(data.terminology);
    terminology = getSchoolTerminology(termStr);
  } else {
    terminology = defaultTerminology;
  }
  
  const dict = terminology.dictionary;

  // Handler for updating nested terminology fields
  const handleTermChange = (category: string, field: string, value: string) => {
    const updatedTerminology = {
      ...terminology,
      dictionary: {
        ...terminology.dictionary,
        [category]: {
          ...(terminology.dictionary as any)[category],
          [field]: value
        }
      }
    };
    updateField("terminology", updatedTerminology);
  };

  const categories = [
    { key: "admissions", label: "Pendaftaran (Admissions)", desc: "Istilah untuk pendaftaran murid baru" },
    { key: "student", label: "Siswa (Student)", desc: "Siswa, Mahasiswa, atau Santri" },
    { key: "teacher", label: "Guru (Teacher)", desc: "Guru, Dosen, atau Ustadz" },
    { key: "extracurricular", label: "Ekstrakurikuler", desc: "Ekskul, UKM, Kegiatan Kampus" },
    { key: "classroom", label: "Kelas (Classroom)", desc: "Kelas, Rombel, atau Tingkat" },
    { key: "major", label: "Jurusan (Major)", desc: "Jurusan atau Program Studi" },
    { key: "alumni", label: "Alumni", desc: "Ikatan Alumni" },
    { key: "staff", label: "Staf", desc: "Tenaga Kependidikan" },
    { key: "principal", label: "Kepala Sekolah", desc: "Kepala Sekolah, Direktur, Mudir" },
  ];

  return (
    <Card className="border-slate-100 shadow-sm rounded-xl overflow-hidden mt-8">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 rounded-xl text-blue-700">
            <BookOpen size={20} />
          </div>
          <div>
            <CardTitle className="text-xl font-bold">Kamus Terminologi Khusus</CardTitle>
            <CardDescription>
              Ubah istilah yang digunakan di seluruh frontend agar sesuai dengan identitas instansi Anda (Siswa vs Mahasiswa, PPDB vs SPMB).
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-8">
        <div className="space-y-10">
          {categories.map((cat) => {
            const currentData = (dict as any)[cat.key] || (defaultTerminology.dictionary as any)[cat.key];
            return (
              <div key={cat.key} className="space-y-4 pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                <div>
                  <h4 className="font-bold text-slate-800 text-lg">{cat.label}</h4>
                  <p className="text-sm text-slate-500">{cat.desc}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Label (Umum)</Label>
                    <Input 
                      value={currentData.label} 
                      onChange={(e) => handleTermChange(cat.key, "label", e.target.value)}
                      placeholder="e.g. Pendaftaran" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Bentuk Jamak (Plural)</Label>
                    <Input 
                      value={currentData.plural} 
                      onChange={(e) => handleTermChange(cat.key, "plural", e.target.value)}
                      placeholder="e.g. Siswa-siswi" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Singkatan (Short)</Label>
                    <Input 
                      value={currentData.short} 
                      onChange={(e) => handleTermChange(cat.key, "short", e.target.value)}
                      placeholder="e.g. PPDB" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Nama Resmi (Long)</Label>
                    <Input 
                      value={currentData.long} 
                      onChange={(e) => handleTermChange(cat.key, "long", e.target.value)}
                      placeholder="e.g. Penerimaan Peserta Didik Baru" 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
