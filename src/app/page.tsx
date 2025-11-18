"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Cpu, MemoryStick, HardDrive, Plus, Trash2, Calculator, Save, FolderOpen, AlertCircle, ArrowRight } from "lucide-react";
import { profileApi, calculationApi, type Profile as ApiProfile, type Service as ApiService } from "@/lib/api";

interface Service {
  id: number;
  name: string;
  cpu: number | "";
  ram: number | "";
  ssd: number | "";
}

interface CalculationResult {
  serviceName: string;
  currentCpu: number;
  currentRam: number;
  currentSsd: number;
  requiredCpu: number;
  requiredRam: number;
  requiredSsd: number;
  scalingFactor: number;
}

interface Profile {
  name: string;
  currentQps: number | "";
  targetQps: number | "";
  services: Service[];
}

export default function Home() {
  const [currentQps, setCurrentQps] = useState<number | "">(100);
  const [targetQps, setTargetQps] = useState<number | "">(1000);
  const [services, setServices] = useState<Service[]>([
    { id: 1, name: "Auth Service", cpu: 2, ram: 4, ssd: 10 },
    { id: 2, name: "Order Processor", cpu: 4, ram: 8, ssd: 20 },
  ]);
  const [results, setResults] = useState<CalculationResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [newProfileName, setNewProfileName] = useState("");
  const [loadedProfile, setLoadedProfile] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    loadProfilesFromBackend();
  }, []);

  const loadProfilesFromBackend = async () => {
    try {
      setIsLoading(true);
      const backendProfiles = await profileApi.getAll();
      setProfiles(
        backendProfiles.map((p) => ({
          name: p.name,
          currentQps: p.currentQps,
          targetQps: p.targetQps,
          services: p.services.map((s) => ({
            id: s.id || Date.now(),
            name: s.name,
            cpu: s.cpu,
            ram: s.ram,
            ssd: s.ssd,
          })),
        }))
      );
    } catch (err) {
      console.error("Failed to load profiles from backend", err);
      // Fall back to empty profiles if backend not available
      setProfiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddService = () => {
    setServices([
      ...services,
      { id: Date.now(), name: "", cpu: "", ram: "", ssd: "" },
    ]);
  };

  const handleRemoveService = (id: number) => {
    setServices(services.filter((service) => service.id !== id));
  };

  const handleServiceChange = (id: number, field: keyof Service, value: string | number) => {
    setServices(
      services.map((service) =>
        service.id === id ? { ...service, [field]: value } : service
      )
    );
  };

  const handleCalculate = async () => {
    setError(null);
    if (!currentQps || currentQps <= 0 || !targetQps || targetQps < 0) {
      setError("Current and Target QPS must be positive numbers.");
      setResults(null);
      return;
    }

    try {
      setIsLoading(true);
      const response = await calculationApi.calculate({
        currentQps: Number(currentQps),
        targetQps: Number(targetQps),
        services: services.map((s) => ({
          name: s.name,
          cpu: Number(s.cpu) || 0,
          ram: Number(s.ram) || 0,
          ssd: Number(s.ssd) || 0,
        })),
      });
      setResults(response.results);
    } catch (err: any) {
      setError(err.message || "Failed to calculate resources");
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveProfile = async () => {
    if (!newProfileName) {
      toast({ title: "Error", description: "Profile name cannot be empty.", variant: "destructive" });
      return;
    }
    if (profiles.some(p => p.name === newProfileName)) {
      toast({ title: "Error", description: "A profile with this name already exists.", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);
      const newProfile: ApiProfile = {
        name: newProfileName,
        currentQps: Number(currentQps),
        targetQps: Number(targetQps),
        services: services.map((s) => ({
          name: s.name,
          cpu: Number(s.cpu) || 0,
          ram: Number(s.ram) || 0,
          ssd: Number(s.ssd) || 0,
        })),
      };
      await profileApi.create(newProfile);
      
      const updatedProfiles = [
        ...profiles,
        {
          name: newProfileName,
          currentQps,
          targetQps,
          services,
        },
      ];
      setProfiles(updatedProfiles);
      setNewProfileName("");
      setLoadedProfile(newProfile.name);
      toast({ title: "Success", description: `Profile "${newProfileName}" saved.` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to save profile", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadProfile = (profileName: string) => {
    const profile = profiles.find(p => p.name === profileName);
    if (profile) {
      setCurrentQps(profile.currentQps);
      setTargetQps(profile.targetQps);
      setServices(profile.services);
      setLoadedProfile(profile.name);
      setResults(null);
      setError(null);
      toast({ title: "Profile Loaded", description: `Configuration for "${profileName}" has been loaded.` });
    }
  };

  const handleDeleteProfile = async (profileName: string) => {
    try {
      setIsLoading(true);
      await profileApi.delete(profileName);
      const updatedProfiles = profiles.filter(p => p.name !== profileName);
      setProfiles(updatedProfiles);
      if (loadedProfile === profileName) {
        setLoadedProfile("");
      }
      toast({ title: "Profile Deleted", description: `Profile "${profileName}" has been deleted.` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to delete profile", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const totals = useMemo(() => {
    const current = services.reduce(
      (acc, srv) => ({
        cpu: acc.cpu + (Number(srv.cpu) || 0),
        ram: acc.ram + (Number(srv.ram) || 0),
        ssd: acc.ssd + (Number(srv.ssd) || 0),
      }),
      { cpu: 0, ram: 0, ssd: 0 }
    );

    const required = results
      ? results.reduce(
          (acc, res) => ({
            cpu: acc.cpu + res.requiredCpu,
            ram: acc.ram + res.requiredRam,
            ssd: acc.ssd + res.requiredSsd,
          }),
          { cpu: 0, ram: 0, ssd: 0 }
        )
      : { cpu: 0, ram: 0, ssd: 0 };

    return { current, required };
  }, [services, results]);


  return (
    <main className="container mx-auto py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold font-headline text-primary">QPScal</h1>
          <p className="text-lg text-muted-foreground mt-2">QPS Resource Estimator</p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>1. Configuration</CardTitle>
            <CardDescription>
              Enter your current and target QPS, then list your services and their current resource usage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <fieldset className="space-y-4">
              <legend className="text-lg font-medium mb-2">Queries Per Second (QPS)</legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="current-qps">Current QPS</Label>
                  <Input id="current-qps" type="number" placeholder="e.g., 100" value={currentQps} onChange={e => setCurrentQps(Number(e.target.value))} min="0"/>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target-qps">Target QPS</Label>
                  <Input id="target-qps" type="number" placeholder="e.g., 1000" value={targetQps} onChange={e => setTargetQps(Number(e.target.value))} min="0"/>
                </div>
              </div>
            </fieldset>
            
            <fieldset className="space-y-4">
              <legend className="text-lg font-medium">Services</legend>
              <div className="space-y-4">
                 <div className="hidden md:grid grid-cols-12 gap-4 items-center px-4 font-medium text-muted-foreground text-sm">
                    <div className="col-span-5">Service Name</div>
                    <div className="col-span-2">CPU (cores)</div>
                    <div className="col-span-2">RAM (GB)</div>
                    <div className="col-span-2">SSD (GB)</div>
                    <div className="col-span-1"></div>
                </div>
                {services.map((service, index) => (
                  <div key={service.id} className="grid grid-cols-12 gap-2 md:gap-4 items-center p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className="col-span-12 md:col-span-5">
                      <Label htmlFor={`name-${service.id}`} className="md:hidden text-xs text-muted-foreground">Service Name</Label>
                      <Input id={`name-${service.id}`} placeholder={`Service ${index + 1}`} value={service.name} onChange={e => handleServiceChange(service.id, 'name', e.target.value)}/>
                    </div>
                    <div className="col-span-4 md:col-span-2">
                      <Label htmlFor={`cpu-${service.id}`} className="md:hidden text-xs text-muted-foreground">CPU</Label>
                      <Input id={`cpu-${service.id}`} type="number" placeholder="e.g., 2" value={service.cpu} onChange={e => handleServiceChange(service.id, 'cpu', Number(e.target.value) >= 0 ? Number(e.target.value) : '')} min="0"/>
                    </div>
                     <div className="col-span-4 md:col-span-2">
                      <Label htmlFor={`ram-${service.id}`} className="md:hidden text-xs text-muted-foreground">RAM</Label>
                      <Input id={`ram-${service.id}`} type="number" placeholder="e.g., 4" value={service.ram} onChange={e => handleServiceChange(service.id, 'ram', Number(e.target.value) >= 0 ? Number(e.target.value) : '')} min="0"/>
                    </div>
                     <div className="col-span-4 md:col-span-2">
                      <Label htmlFor={`ssd-${service.id}`} className="md:hidden text-xs text-muted-foreground">SSD</Label>
                      <Input id={`ssd-${service.id}`} type="number" placeholder="e.g., 10" value={service.ssd} onChange={e => handleServiceChange(service.id, 'ssd', Number(e.target.value) >= 0 ? Number(e.target.value) : '')} min="0"/>
                    </div>
                    <div className="col-span-12 md:col-span-1 text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleRemoveService(service.id)} aria-label="Remove service">
                        <Trash2 className="h-4 w-4 text-destructive/70 hover:text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" onClick={handleAddService}><Plus className="mr-2 h-4 w-4" /> Add Service</Button>
            </fieldset>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                  <Select onValueChange={handleLoadProfile} value={loadedProfile}>
                      <SelectTrigger className="w-[180px]">
                          <FolderOpen className="mr-2 h-4 w-4"/>
                          <SelectValue placeholder="Load Profile" />
                      </SelectTrigger>
                      <SelectContent>
                          {profiles.map(p => (
                            <div key={p.name} className="flex items-center justify-between">
                              <SelectItem value={p.name} className="flex-grow">{p.name}</SelectItem>
                              <Button variant="ghost" size="icon" className="mr-2 h-7 w-7" onClick={(e) => { e.stopPropagation(); handleDeleteProfile(p.name); }}>
                                <Trash2 className="h-4 w-4 text-destructive/70"/>
                              </Button>
                            </div>
                          ))}
                      </SelectContent>
                  </Select>
                  <AlertDialog>
                      <AlertDialogTrigger asChild>
                          <Button variant="outline"><Save className="mr-2 h-4 w-4" /> Save Profile</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Save Configuration Profile</AlertDialogTitle>
                              <AlertDialogDescription>
                                  Enter a name for your current configuration to save it for later use.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                           <Input placeholder="Profile name..." value={newProfileName} onChange={e => setNewProfileName(e.target.value)} />
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleSaveProfile}>Save</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
              </div>

             <Button onClick={handleCalculate} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold w-full sm:w-auto">
                <Calculator className="mr-2 h-5 w-5" /> Calculate Required Resources
            </Button>
          </CardFooter>
        </Card>
        
        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Calculation Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {results && (
            <Card className="animate-in fade-in-50 duration-500">
                <CardHeader>
                    <CardTitle>2. Results</CardTitle>
                    <CardDescription>Required resources based on a scaling factor of {results[0]?.scalingFactor.toFixed(2)}x.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Total Current Resources</CardTitle>
                            </CardHeader>
                            <CardContent className="flex justify-around text-center">
                                <div className="space-y-1"><Cpu className="mx-auto text-muted-foreground"/> <p className="font-bold text-lg">{totals.current.cpu.toFixed(2)}</p><p className="text-xs text-muted-foreground">CPU</p></div>
                                <div className="space-y-1"><MemoryStick className="mx-auto text-muted-foreground"/> <p className="font-bold text-lg">{totals.current.ram.toFixed(2)}</p><p className="text-xs text-muted-foreground">RAM</p></div>
                                <div className="space-y-1"><HardDrive className="mx-auto text-muted-foreground"/> <p className="font-bold text-lg">{totals.current.ssd.toFixed(2)}</p><p className="text-xs text-muted-foreground">SSD</p></div>
                            </CardContent>
                        </Card>
                        <Card className="border-accent">
                            <CardHeader>
                                <CardTitle className="text-base">Total Required Resources</CardTitle>
                            </CardHeader>
                             <CardContent className="flex justify-around text-center">
                                <div className="space-y-1"><Cpu className="mx-auto text-accent"/> <p className="font-bold text-lg text-accent">{totals.required.cpu.toFixed(2)}</p><p className="text-xs text-muted-foreground">CPU</p></div>
                                <div className="space-y-1"><MemoryStick className="mx-auto text-accent"/> <p className="font-bold text-lg text-accent">{totals.required.ram.toFixed(2)}</p><p className="text-xs text-muted-foreground">RAM</p></div>
                                <div className="space-y-1"><HardDrive className="mx-auto text-accent"/> <p className="font-bold text-lg text-accent">{totals.required.ssd.toFixed(2)}</p><p className="text-xs text-muted-foreground">SSD</p></div>
                            </CardContent>
                        </Card>
                    </div>

                    <Table>
                        <TableCaption>Breakdown of required resources per service.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Service Name</TableHead>
                                <TableHead className="text-right">CPU (cores)</TableHead>
                                <TableHead className="text-right">RAM (GB)</TableHead>
                                <TableHead className="text-right">SSD (GB)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {results.map((res, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{res.serviceName}</TableCell>
                                    <TableCell className="text-right font-mono">
                                        <div className="flex items-center justify-end gap-2">
                                            {res.currentCpu.toFixed(2)}
                                            <ArrowRight className="h-4 w-4 text-muted-foreground"/>
                                            <span className="font-bold text-accent">{res.requiredCpu.toFixed(2)}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-mono">
                                        <div className="flex items-center justify-end gap-2">
                                            {res.currentRam.toFixed(2)}
                                            <ArrowRight className="h-4 w-4 text-muted-foreground"/>
                                            <span className="font-bold text-accent">{res.requiredRam.toFixed(2)}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-mono">
                                        <div className="flex items-center justify-end gap-2">
                                            {res.currentSsd.toFixed(2)}
                                            <ArrowRight className="h-4 w-4 text-muted-foreground"/>
                                            <span className="font-bold text-accent">{res.requiredSsd.toFixed(2)}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )}
      </div>
    </main>
  );
}
