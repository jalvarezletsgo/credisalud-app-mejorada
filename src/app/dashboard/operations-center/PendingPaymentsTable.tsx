'use client';

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Eye, Check, X, Link as LinkIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { doc, writeBatch, getDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useToast } from '@/components/ui/use-toast';
import type { PaymentWithContext, Proposal, UserProfile } from '@/types';
import { sendPaymentVerifiedEmail } from '@/app/dashboard/admin/user-management/actions';

interface PendingPaymentsTableProps {
    payments: PaymentWithContext[];
}

export function PendingPaymentsTable({ payments }: PendingPaymentsTableProps) {
    const [selectedPayment, setSelectedPayment] = useState<PaymentWithContext | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const { toast } = useToast();

    const handleVerify = async (payment: PaymentWithContext, newStatus: 'verified' | 'rejected') => {
        setIsVerifying(true);
        try {
            const paymentRef = doc(db, 'proposals', payment.proposalId, 'payments', payment.id);
            const proposalRef = doc(db, 'proposals', payment.proposalId);
            const profileRef = doc(db, 'profiles', payment.patientUid);

            const batch = writeBatch(db);
            
            batch.update(paymentRef, { 
                status: newStatus,
                verifiedAt: new Date(),
            });
            
            let profileData: UserProfile | null = null;
            if (newStatus === 'verified') {
                const profileSnap = await getDoc(profileRef);
                if (profileSnap.exists()) {
                    profileData = profileSnap.data() as UserProfile;
                    batch.update(profileRef, { crediPulse: increment(20) });
                }
            }

            await batch.commit();
            
            if (newStatus === 'verified' && profileData) {
                 await sendPaymentVerifiedEmail({
                    patientEmail: profileData.email,
                    patientName: profileData.nombre || '',
                    amountPaid: payment.amount,
                    userProfile: profileData,
                });
            }

            toast({
                title: `Pago ${newStatus === 'verified' ? 'Verificado' : 'Rechazado'}`,
                description: `El pago de ${payment.patientName} ha sido actualizado.`,
            });
            setSelectedPayment(null);

        } catch (error) {
            console.error("Error al verificar el pago:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo actualizar el estado del pago.' });
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="rounded-lg border bg-card">
            <h3 className="text-lg font-semibold p-4">Aportes a Planes por Verificar</h3>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Paciente</TableHead>
                        <TableHead>Fecha Reporte</TableHead>
                        <TableHead>Monto</TableHead>
                        <TableHead>Pagado a</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payments.length > 0 ? (
                        payments.map((p) => (
                            <TableRow key={p.id}>
                                <TableCell className="font-medium">{p.patientName}</TableCell>
                                <TableCell>{format(p.createdAt.toDate(), 'd MMM yyyy, h:mm a', { locale: es })}</TableCell>
                                <TableCell>${p.amount.toFixed(2)}</TableCell>
                                <TableCell>
                                    <Badge variant={p.paidTo === 'doctor' ? 'secondary' : 'default'}>
                                        {p.paidTo === 'doctor' ? 'Doctor' : 'CrediSalud'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" onClick={() => setSelectedPayment(p)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Revisar
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No hay aportes a planes pendientes de verificación.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            
            <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Verificar Aporte de Pago</DialogTitle>
                        <DialogDescription>
                            Confirma la recepción del pago reportado por <strong>{selectedPayment?.patientName}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">Monto Reportado:</span>
                            <span className="text-2xl font-bold">${selectedPayment?.amount.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">Fecha del Reporte:</span>
                            <span className="font-semibold">{selectedPayment ? format(selectedPayment.createdAt.toDate(), 'PPpp', { locale: es }) : ''}</span>
                        </div>
                        {selectedPayment?.receiptUrl && (
                            <a href={selectedPayment.receiptUrl} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" className="w-full">
                                    <LinkIcon className="mr-2 h-4 w-4" />
                                    Ver Comprobante Adjunto
                                </Button>
                            </a>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="destructive" onClick={() => handleVerify(selectedPayment!, 'rejected')} disabled={isVerifying}>
                            {isVerifying ? <Loader2 className="animate-spin" /> : <X className="mr-2 h-4 w-4" />}
                            Rechazar
                        </Button>
                        <Button onClick={() => handleVerify(selectedPayment!, 'verified')} disabled={isVerifying}>
                             {isVerifying ? <Loader2 className="animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                            Confirmar Pago
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
    