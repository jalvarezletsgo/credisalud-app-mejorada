'use client';

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Eye, Check, X, Loader2, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useToast } from '@/components/ui/use-toast';
import type { AppointmentWithPatient } from '@/types';

interface PendingAppointmentPaymentsTableProps {
    appointments: AppointmentWithPatient[];
}

export function PendingAppointmentPaymentsTable({ appointments }: PendingAppointmentPaymentsTableProps) {
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithPatient | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const { toast } = useToast();

    const handleVerify = async (appointment: AppointmentWithPatient, newStatus: 'programada' | 'cancelada') => {
        setIsVerifying(true);
        try {
            const appointmentRef = doc(db, 'appointments', appointment.id);

            await updateDoc(appointmentRef, {
                status: newStatus,
                // Opcional: guardar quién y cuándo se verificó
                // paymentVerifiedBy: adminUid,
                // paymentVerifiedAt: new Date(),
            });

            toast({
                title: `Cita ${newStatus === 'programada' ? 'Confirmada' : 'Cancelada'}`,
                description: `La cita de ${appointment.patientName} ha sido actualizada.`,
            });
            setSelectedAppointment(null);

        } catch (error) {
            console.error("Error al verificar el pago de la cita:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo actualizar el estado de la cita.' });
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="rounded-lg border bg-card">
            <h3 className="text-lg font-semibold p-4">Pagos de Citas por Verificar</h3>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Paciente</TableHead>
                        <TableHead>Fecha Reporte</TableHead>
                        <TableHead>Monto Consulta</TableHead>
                        <TableHead>Referencia</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {appointments.length > 0 ? (
                        appointments.map((app) => (
                            <TableRow key={app.id}>
                                <TableCell className="font-medium">{app.patientName}</TableCell>
                                <TableCell>{format(app.createdAt.toDate(), 'd MMM yyyy, h:mm a', { locale: es })}</TableCell>
                                <TableCell>${app.consultationPrice?.toFixed(2) ?? 'N/A'}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{app.paymentConfirmationNumber || 'N/D'}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" onClick={() => setSelectedAppointment(app)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Revisar
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No hay pagos de citas pendientes de verificación.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            {/* Modal de Verificación de Cita */}
            <Dialog open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Verificar Pago de Cita</DialogTitle>
                        <DialogDescription>
                            Confirma la recepción del pago reportado por <strong>{selectedAppointment?.patientName}</strong> para su cita.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">Monto de la Consulta:</span>
                            <span className="text-2xl font-bold">${selectedAppointment?.consultationPrice?.toFixed(2) ?? 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">Número de Referencia:</span>
                            <span className="font-semibold text-lg">{selectedAppointment?.paymentConfirmationNumber || 'No proveído'}</span>
                        </div>
                        {selectedAppointment?.paymentImageUrl && (
                            <a href={selectedAppointment.paymentImageUrl} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" className="w-full">
                                    <LinkIcon className="mr-2 h-4 w-4" />
                                    Ver Comprobante Adjunto
                                </Button>
                            </a>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="destructive" onClick={() => handleVerify(selectedAppointment!, 'cancelada')} disabled={isVerifying}>
                            {isVerifying ? <Loader2 className="animate-spin" /> : <X className="mr-2 h-4 w-4" />}
                            Rechazar
                        </Button>
                        <Button onClick={() => handleVerify(selectedAppointment!, 'programada')} disabled={isVerifying}>
                            {isVerifying ? <Loader2 className="animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                            Confirmar Cita
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
