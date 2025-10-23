'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Scroll, MessageSquareQuote, Download, Mail } from 'lucide-react';
import { useEffect, useState, UIEvent } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal, Payment } from '@/types';
import JourneyStepper from '@/components/shared/JourneyStepper';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateFinancials } from '@/features/finance/services/financialService';
import InitialPaymentManager from '@/components/shared/InitialPaymentManager';
import FinancingProgressBar from '@/components/shared/FinancingProgressBar';
import html2pdf from 'html2pdf.js';

const getStepFromProposal = (proposal: Proposal | null): number => {
    if (!proposal) return 1;
    if (proposal.status === 'active' || proposal.status === 'completed') return 4;
    // Si el contrato está aceptado, ya estamos en el paso 3, independientemente del pago
    if (proposal.contractAcceptedDate || proposal.status === 'approved') return 3; 
    if (proposal.status === 'sent' || proposal.status === 'negotiation' || proposal.status === 'draft') return 2;
    return 1;
};

const ContractContent = ({ proposal, patientName }: { proposal: Proposal, patientName: string }) => {
    const formalizationDate = proposal.createdAt?.toDate().toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' }) || 'Fecha no disponible';
    
    return (
        <div id="contract-to-print" className="prose prose-sm max-w-none text-gray-700 bg-white p-8">
            <header className="not-prose mb-8 flex items-center justify-between">
                <div className="w-1/4">
                    <Image src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="Logo CrediSalud" width={140} height={45} />
                </div>
                <div className="w-1/2 text-center">
                    <p className="font-bold italic text-sm">Salud a tu alcance</p>
                </div>
                <div className="w-1/4 text-right text-xs text-gray-500">
                    <p>Venezuela, CCS</p>
                    <p>{formalizationDate}</p>
                </div>
            </header>
            
            <p><strong>CREDISALUD C.A.</strong>, UN BIENESTAR A TU ALCANCE, bajo este lema la Sociedad Mercantil CREDISALUD C.A. ofrece al pueblo venezolano una posibilidad adquisitiva mediante el sistema de compra programada. Dicho sistema consiste en incorporar personas, donde cada una puede adquirir derechos y obligaciones diferentes, según su voluntad y presupuesto, y beneficiarse de acuerdo a su libre elección.</p>
            <p>A continuación se enuncian las Condiciones Generales y Operativas que rigen UN BIENESTAR A TU ALCANCE, las cuales han sido escritas en términos comprensibles para evitar interpretaciones ajenas a lo aquí expresado, de ahí que la lectura y comprensión de las mismas sean una condición básica para que el solicitante tenga total conocimiento de sus derechos y responsabilidades de la administradora del plan. Forman parte de este acuerdo, por un lado CREDISALUD C.A. identificada como <strong>LA ADMINISTRADORA</strong>: y por el otro el solicitante identificado como <strong>EL AFILIADO</strong> ({patientName}).</p>

            <ol className="list-decimal space-y-4">
              <li>
                  <strong>Primera: De la solicitud de inscripción.</strong> La solicitud de inscripción para formar parte del programa se realizará a través de LA ADMINISTRADORA o de una empresa autorizada por la misma para tal fin. Dicha inscripción tendrá un costo que será utilizado para sufragar exclusivamente honorarios de representación y gastos de divulgación. Por esta razón, el pago bajo este concepto no podrá ser reintegrado, luego de transcurrido el plazo establecido en la legislación vigente para la Defensa de las Personas en el Acceso a los Bienes y Servicios, contado a partir de la firma de la solicitud de inscripción y la aceptación de estas condiciones generales.
              </li>
              <li>
                  <strong>SEGUNDA: De la CIRUGÍA elegida son mencionadas en la solicitud de inscripción.</strong> El precio de dicha CIRUGÍA durante toda la vigencia del programa será el "Precio Indicado Por El Doctor Tratante" determinado o sugerido por el cliente o autorizado por la administradora, en adelante denominado por sus siglas P.V.P. Cada vez que estos modifiquen el P.V.P., LA ADMINISTRADORA automáticamente modificará el precio de referencia. Esta variación del P.V.P. será válida para EL AFILIADO sea o no "intervenido", durante todo el plan, hasta que adquiera la totalidad de los ( ) Factores Mínimos de Adquisición (FM.A.) establecidos en el mismo.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> Si la CIRUGÍA elegida representa un peligro para el paciente según los resultados de los exámenes, o fuera considerada por LA ADMINISTRADORA económicamente inviable por las complicaciones y riesgos que generaría para el paciente y el Doctor, aquélla dispondrá cuantas veces sea necesario y con criterio de equidad, cuál otra fecha reemplazará a la elegida para ese momento, entre aquellas recomendadas por el Doctor tratante y que muestren semejanza primordialmente en precio. Esta circunstancia no podrá dar lugar a reclamos de ninguna índole contra LA ADMINISTRADORA, ya que dichos cambios dependen de la salud y bienestar del paciente.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo segundo:</strong> Por otra parte, EL AFILIADO designado como "APTO PARA SU INTERVENCIÓN" podrá solicitar que le asignen las prótesis o tratamientos, elegida para su intervención, siempre y cuando exista disponibilidad en el mercado al momento de la intervención; ajustando al contado la diferencia que corresponda, si la hubiese.</p>
              </li>
              <li>
                  <strong>TERCERA: Del valor y de la adquisición del Factor Mínimo.</strong> El Factor Mínimo de Adquisición, en adelante denominado por sus siglas F.M.A., será la unidad de pago ordinaria que el programa prevé. El valor de cada F.M.A. equivale al 3,4113% del P.V.P., calculado al día de su efectivo pago; y está conformado por los siguientes conceptos:
                  <ul className="list-disc pl-6 mt-2">
                      <li>-Aporte puro: equivalente a 2,8571% del P.V.P. del presupuesto elegido, en cada F.M.A.</li>
                      <li>Costo administrativo: equivalente a 0,40% del P.V.P. de la intervención, en cada F.M.A.</li>
                      <li>- Fondo de reserva: equivalente a 0,14% del P.V.P. de la intervención elegida en cada F.M.A.</li>
                      <li>- Garantía de pago: equivalente a 0,0142% del P.V.P. de la intervención elegida, en cada F.M.A.</li>
                  </ul>
                  <p>EL AFILIADO se compromete a adquirir cada uno de los ( ) F.M.A. establecidos en el plan por adelantado, mensual e ininterrumpidamente, el día que LA ADMINISTRADORA establezca como fecha de vencimiento. Dichos pagos se realizarán en las oficinas de LA ADMINISTRADORA, así como en las que ésta designe como unidades recaudadoras de cobranza o en las entidades bancarias acreditadas.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> Según lo dispuesto en la TERCERA CONDICIÓN, en beneficio de EL AFILIADO si varía el P.V.P. el cálculo de los porcentajes sólo afectará a los F.M.A. aún no adquiridos. Esta última disposición será válida para todos los afiliados, sean o no "INTERVENIDOS" Dicha variación será informada a todos los afiliados a través de su CORREO.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo segundo:</strong> Los pagos realizados a través de las entidades bancarias acreditadas deberán ser canjeados por recibos oficiales emitidos y validados por LA ADMINISTRADORA, en un plazo máximo de treinta (30) días después de efectuado el depósito; de lo contrario los F.M.A. cancelados con dichos depósitos podrán ser considerados en atraso.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Paragrafo tercero:</strong> Luego de que se cumplaro establecido en la SEGUNDA CONDICION, SI EL AFILIADO decidiese adquirir una cantidad de F.M.A. superior al compromiso mensual establecido, los mismos serán abonados al organigrama de pago en forma REGRESIVA, es decir a partir de la última hacia atrás para restar tiempo de pago, ya que nunca se puede abonar para dejar de cancelar unos meses.</p>
              </li>
              <li>
                  <strong>CUARTA: De la secuencia de la adquisición de los F. M. A. y de la duración del plan.</strong> La secuencia de adquisición será de un (1) F.M.A. cada mes, ininterrumpidamente durante todo el plan, con excepción de los meses sexto (6°), duodécimo (12°), en los cuales se adquirirán dos (2) F.M.A. a la vez en cada uno de esos meses. Se considerará honrado el compromiso asumido por EL AFILIADO cuando éste demuestre haber cancelado a LA ADMINISTRADORA, la totalidad de los ( ) F.M.A. previstos en el Plan, según la forma y valor que se establece en la CUARTA CONDICIÓN y dentro del lapso señalado para la duración del plan.
              </li>
              <li>
                  <strong>Sexta: De la inexistencia de intereses y del atraso en la adquisición de los F. M. A.</strong> El plan no prevé el pago de intereses. El atraso se producirá si a la fecha de vencimiento señalada en la CONDICIÓN CUARTA, EL AFILIADO no ha adquirido el o los F.M.A. correspondientes a ese mes, no siendo admisibles pagos parciales. Ante este incumplimiento, EL AFILIADO deberá cancelar un gravamen punitorio, equivalente al 1% mensual de cada F.M.A. en atraso. El período de retraso se computará por plazos mensuales; es decir, dicho gravamen punitorio deberá ser pagado por cada mes en retraso en la adquisición de cada F.M.A.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> Se establecerá como "fecha de adquisición" el día y la hora en que se haga efectivo el pago, considerándose en atraso los F.M.A. adquiridos (por error o desconocimiento) con valor inferior al establecido para dicha fecha y los adquiridos con cheques, transacciones fallidas, depósitos extraviados y transferencias no acreditadas, que el banco emisor no pague o respalde por cualquier motivo no atribuible a LA ADMINISTRADORA</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo segundo:</strong> El atraso en la adquisición de los F.M.A. para EL AFILIADO "INTERVENIDO QUIRÚRGICAMENTE", será tratado de acuerdo a estas Condiciones Generales.</p>
              </li>
              <li>
                  <strong>SEXTA: Seguro para emergencia.</strong> El porcentaje señalado en la CUARTA CONDICIÓN bajo este concepto, como uno de los valores que componen cada uno de los treinta y cinco (35) F.M.A., tiene como propósito asegurar al paciente para que en caso de presentarse una urgencia médica que no pueda ser tratada en la unidad quirúrgica contrata, se pueda accionar este seguro y pueda ser trasladado a un lugar donde cuenten con los equipos médicos necesarios para su mejora, garantizando y preservando la vida del paciente.
              </li>
              <li>
                  <strong>SÉPTIMA: Se denomina "Adjudicatario"</strong> a EL AFILIADO cuando ha sido designado para recibir la orden para su intervención, siempre y cuando cumpla con los requisitos establecidos por LA ADMINISTRADORA de acuerdo a este contrato. Los afiliados se darán por notificados por correo, en la cual también se informará la fecha y lugar de su OPERACIÓN . Estos resultados están sujetos a rectificación si existiera un compromiso de actualización de pago previo, abonos extras o atrasos en los pagos por parte de EL AFILIADO.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> Si fortuitamente una de estas intervenciones médicas no pudiese realizarse con la regularidad descrita, la misma se trasladará a una fecha posterior.</p>
              </li>
              <li>
                  <strong>Octava: De las modalidades de adjudicación de una intervención médica para EL AFILIADO</strong>, es cuando éste haya cumplido con las obligaciones de pago contraídas, reuniendo el 50% de inicial. Para ser designado "Adjudicatario" por cualquiera de estas modalidades, es requisito indispensable que EL AFILIADO esté al día en la adquisición de los F.M.A.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> tendrá siete (07) días hábiles a partir para presentar los recaudos exigidos por LA ADMINISTRADORA. De no cumplir con estos requisitos EL AFILIADO perderá el derecho de adjudicación en ese mes.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo segundo:</strong> Si EL AFILIADO decide postergar temporalmente por voluntad propia su condición de "Adjudicatario" y retrasa su intervención médica, deberá asumir y cancelar al contado las diferencias en las variaciones del P.V.P. Ocurridas entre la fecha de su designación y el momento de recibir la misma. Esta disposición también será válida si EL AFILIADO elige una Protesis de la cual no exista disponibilidad en el mercado al momento de su designación como"Adjudicatario".</p>
              </li>
              <li>
                  <strong>Décima: La Modalidad que incluye la opción denominada carrera de abonos</strong>, en la cual los miembros que abonen F.M.A. regresivos (a partir del N° __). En esta opción serán contemplados los F.M.A. abonados tantos los que los mantienen al día como los abonados de forma regresiva.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> EL AFILIADO que resulte Adjudicatario deberá presentar a LA ADMINISTRADORA los recaudos correspondientes los recaudos ofrecidos en un plazo no mayor a siete (07) días hábiles a partir de la notificación de los de adjudicación.</p>
              </li>
              <li>
                  <strong>Decimoprimera: Designación de la intervención médica</strong>, es requisito indispensable que EL AFILIADO adquiera previamente la condición de "Adjudicatario". Una vez designado, éste tendrá siete (07) días hábiles a partir de la notificación LA ADMINISTRADORA exigirá una fianza u otra garantía por los F.M.A. en saldo. Se constituirá un instrumento legal que asegure a LA ADMINISTRADORA. En caso de incumplimiento LA ADMINISTRADORA tendrá causa justificada para ejecutar legalmente todas las garantías otorgadas y disponer de las garantías entregadas. La plena solvencia sólo será adquirida por EL AFILIADO "Adjudicatario" cuando cumpla de su parte con todas las obligaciones inherentes al contrato establecido.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo único:</strong> Los equipos, prótesis, medicamentos, injertos, entre otros que serán usados en los afilados "Adjudicatarios", según su solicitud, provendrán únicamente de los distribuidores autorizados y reconocidos comercialmente por LA ADMINISTRADORA. Cuando la causa de atrasos en la entrega de estos equipos y prótesis provenga de los distribuidores autorizados, u obedezca al hecho fortuito o fuerza mayor, no se le atribuye a LA ADMINISTRADORA esta responsabilidad.</p>
              </li>
              <li>
                  <strong>Decimosegunda: De la transferencia.</strong> En cualquier momento a su propio juicio y conveniencia. EL AFILIADO que se encuentre al día con sus obligaciones de pago podrá transferir sus derechos, obligaciones y participación contractual a otra persona a quien él elija y presente como su reemplazante. No es labor, ni responsabilidad de LA ADMINISTRADORA buscar o presentar a esta persona. LA ADMINISTRADORA podrá válidamente oponerse a esta transferencia y negarle el derecho de admisión a la persona presentada por EL AFILIADO, si la misma no reuniese la necesaria solvencia económica o moral que se exige de los afiliados.
              </li>
              <li>
                  <strong>Decimotercera: De la solvencia.</strong> SI EL AFILIADO decidiera, por cualquier motivo, no continuar participando activa y económicamente, el reintegro de los F.M.A. sólo podrá ser efectuado al cierre de operaciones de su plan programado, El Factor Indexador de Corrección Monetaria que será utilizado, en esa fecha, para determinar el monto a reintegrar, equivaldrá al de la tasa de interés promedio pagada por las entidades bancarias, para las cuentas de ahorro personal por montos similares, en ese mismo período. Nunca serán motivo de reintegro o devolución las sumas pagadas por concepto de costo administrativo, gravamen punitorio, fondo de reserva y otras garantías. Si el atraso se produjese después de la intervención médica LA ADMINISTRADORA podrá ejecutar el saldo impago, como íntegramente vencido, haciendo valer todos los derechos de ley y garantías constituidas a su favor. EL AFILIADO entiende y acepta que sus aportes mensuales son de máximo compromiso y obligación para que otros AFILIADOS, puedan obtener el mismo beneficio.
              </li>
              <li>
                  <strong>Decimocuarta: De la garantía de pago.</strong> La garantía de pago es un medio convencional por el cual se armonizan los intereses particulares de los afiliados y de LA ADMINISTRADORA en general en el supuesto de acontecer circunstancias no deseadas como la muerte o incapacidad total y permanente de quienes integran el mismo, o su quiebra en el caso de tratarse de personas jurídicas, debiéndose en todos los casos comprobarse estos extremos mediante constancia judicial firme. LA ADMINISTRADORA proveerá un medio de protección colectivo a través de la gestión de una administradora de riesgos, por el cual la administradora resultará indemne frente al acontecimiento de esos riesgos. De tal modo, si ocurriera el fallecimiento de EL AFILIADO O se produjere su incapacidad total y permanente, no devinientes de daños intencionalmente infligidos a sí mismo, o a su participación en hechos delictivos o actividades voluntarias de alto riesgo, o a catástrofes naturales; EL AFILIADO O SUS herederos, según sea el caso, recibirán los siguientes beneficios:
                  <ol type="a" className="list-alpha">
                      <li>Exoneración del cumplimiento de toda obligación de pago existente para con LA ADMINISTRADORA, cuyo vencimiento sea posterior al hecho de la muerte o incapacidad judicialmente comprobadas.</li>
                      <li>SI EL AFILIADO fuere persona jurídica, la declaración judicial de su quiebra firme equivaldrá al fallecimiento de una persona física. En tal caso los beneficios pactados se cumplirán por LA ADMINISTRADORA a favor del juez del juicio de quiebra o de quien éste indicare, en las condiciones pactadas.</li>
                  </ol>
                  El costo de este beneficio equivaldrá al 1% del P.V.P. de la intervención médica, abonándose 0,5% al momento de la inscripción y el 0,5% restante dividido equitativamente representando el porcentaje señalado en la CUARTA CONDICIÓN bajo este concepto, como uno de los valores que componen cada uno de los ( ) F.M.A. Son requisitos para la obtención de estos beneficios, que EL AFILIADO, siendo o no adjudicatario según el caso, no se hallase en mora en el cumplimiento de ninguna obligación de pago y hubiera adquirido al menos tres (3) F.M.A. en tiempo y forma. El interesado deberá acreditar estos extremos de modo fehaciente.
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo primero:</strong> La acreditación de la muerte, la incapacidad o la quiebra, deberá probarse ante LA ADMINISTRADORA de modo auténtico dentro de los sesenta (60) días de acontecido el reconocimiento judicial del hecho y bajo pena de caducidad de los beneficios.</p>
                  <p className="mt-2 pl-4 border-l-2 border-gray-200"><strong>Parágrafo segundo:</strong> Están exentas de las obligaciones y derechos de esta garantía las personas naturales mayores de sesenta y cinco (65) aros al momento de su inscripcion.Ental caso esas personas no abonardn naturalmente el porcentaje previsto como costo del mismo.</p>
              </li>
              <li>
                  <strong>Decimoquinta: De la información.</strong> Con el propósito de alcanzar una comunicación efectiva con EL AFILADO acerca de las distintas informaciones derivadas del funcionamiento del plan, LA ADMINISTRADORA podrá contactarlo a través de los distintos canales existentes, entre ellos el correo electrónico o convencional, la mensajería de texto de la telefonía móvil y cualquier otro medio de comunicación.
              </li>
              <li>
                  <strong>Decimasexta: De las condiciones.</strong> EL AFILIADO afirma conocer el contenido de este contrato y derechos y obligaciones que asumirá durante todo el plan. concuerda aceptar las Condiciones Generales y Operativas de UN BIENESTAR A TU ALCANCE escritas en este documento como las Únicas válidas en este acuerdo comercial. Al firmar,EL AFILIADO lo acepta conscientemente como el único instrumento esclarecedor de los derechos y obligaciones que asumirá durante todo el plan.
              </li>
            </ol>
            <p>CREDISALUD C.A., A, manifiesta que ha reservado legalmente todos los derechos de divulgación de este contrato, el cual responde a lo estatuido en la legislación vigente referida a los contratos de adhesión. Se hacen dos ejemplares de las condiciones del plan, con el mismo tenor, contenido y efecto. UN BIENESTAR PARA TODOS...//</p>

            <div className="not-prose mt-12 pt-8 border-t-2 text-center text-xs text-gray-600">
                <p className="mt-8">_________________________<br/><strong>{patientName}</strong><br/>(EL AFILIADO)</p>
                <p className="mt-8">_________________________<br/><strong>CREDISALUD C.A.</strong><br/>(LA ADMINISTRADORA)</p>
            </div>
        </div>
    );
};


export default function MyPlanPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);

  const [initialOffer, setInitialOffer] = useState('');
  const [monthlyOffer, setMonthlyOffer] = useState('');


  // --- useEffect para obtener la propuesta principal ---
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
        setLoading(false);
        return;
    }

    const q = query(collection(db, 'proposals'), where('patientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            setProposal(null);
        } else {
            setProposal({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Proposal);
        }
        setLoading(false);
    }, (error) => {
        console.error("Error fetching proposal:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading]);

  // --- useEffect para obtener los pagos de la propuesta encontrada ---
  useEffect(() => {
    if (!proposal) {
        setPayments([]); // Si no hay propuesta, no hay pagos
        return;
    }

    const paymentsQuery = query(collection(db, 'proposals', proposal.id, 'payments'), orderBy('createdAt', 'asc'));
    const unsubscribePayments = onSnapshot(paymentsQuery, (paymentSnapshot) => {
        setPayments(paymentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment)));
    }, (error) => {
        console.error("Error fetching payments:", error);
    });

    return () => unsubscribePayments(); // Limpiar la suscripción de pagos
  }, [proposal]); // Este efecto depende solo de la propuesta
  
  const handleDecision = async (decision: 'approved' | 'rejected' | 'negotiation') => {
    if (!proposal) return;
    setIsProcessing(true);
    
    const updateData: any = {
        status: decision,
        patientDecisionDate: Timestamp.now(),
    };

    if (decision === 'negotiation') {
        const initial = parseFloat(initialOffer);
        const monthly = parseFloat(monthlyOffer);
        if (isNaN(initial) || isNaN(monthly) || initial <= 0 || monthly <= 0) {
            toast({ variant: 'destructive', title: 'Valores inválidos', description: 'Por favor, ingresa montos válidos para tu contra-oferta.' });
            setIsProcessing(false);
            return;
        }
        updateData.patientInitialOffer = initial;
        updateData.patientMonthlyOffer = monthly;
    }

    try {
        await updateDoc(doc(db, 'proposals', proposal.id), updateData);
        let toastMessage = '';
        if (decision === 'approved') toastMessage = 'Has aprobado el plan. ¡Siguiente paso: formalización!';
        if (decision === 'rejected') toastMessage = 'Has rechazado la propuesta.';
        if (decision === 'negotiation') toastMessage = 'Tu contra-oferta ha sido enviada al administrador para su revisión.';
        
        toast({ title: 'Decisión Registrada', description: toastMessage });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar tu decisión.' });
    } finally {
        setIsProcessing(false);
    }
  };

  const handleAcceptContract = async () => {
    if (!proposal) return;
    setIsProcessing(true);
    try {
        await updateDoc(doc(db, 'proposals', proposal.id), {
            contractAcceptedDate: Timestamp.now(),
        });
        toast({ title: 'Contrato Aceptado', description: 'Ahora puedes proceder a realizar el aporte inicial.' });
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar tu aceptación.' });
    } finally {
        setIsProcessing(false);
    }
  }


  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 20) setScrolledToEnd(true);
  };
  
  const handleDownloadPdf = () => {
      const element = document.getElementById('contract-to-print');
      if (!element) return;
      
      const opt = {
        margin:       0.5,
        filename:     `contrato-credisalud-${proposal?.patientName.replace(/\s+/g, '-')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      
      html2pdf().from(element).set(opt).save();
  };

  const handleSendEmail = () => {
      if (!userProfile?.email) return;
      const subject = "Copia de tu Contrato de Adhesión - CrediSalud";
      const body = "Hola,\n\nAdjunto una copia de tu contrato de adhesión con CrediSalud.\n\n(Próximamente el PDF se adjuntará aquí automáticamente).";
      window.location.href = `mailto:${userProfile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };


  if (loading || authLoading) return <div className="flex justify-center items-center h-full p-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (!proposal) return <div className="space-y-8 max-w-4xl mx-auto"><JourneyStepper currentStep={1} /><Card className="text-center"><CardHeader><CardTitle>Sin presupuesto</CardTitle></CardHeader></Card></div>;
  
  const financials = calculateFinancials({
    doctorBudget: proposal.appointmentBudgetAmount,
    initialPercent: proposal.doctorMinimumUpfrontPercent,
    months: proposal.doctorSuggestedMonths,
  });

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <JourneyStepper currentStep={getStepFromProposal(proposal)} />

      {proposal.status === 'sent' && (
        <Card>
            <CardHeader>
                <CardTitle>Revisa y Responde a tu Propuesta</CardTitle>
                <CardDescription>Lee los detalles de tu plan de financiamiento y toma una decisión.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="p-4 bg-secondary rounded-lg grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Aporte p/ Activar</p>
                        <p className="text-xl font-bold text-green-600">${financials.initialPayment.finalAmount.toFixed(2)}</p>
                    </div>
                     <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Cuota Mensual Sugerida</p>
                        <p className="text-xl font-bold">${financials.monthlyPayment.toFixed(2)} <span className="text-sm text-muted-foreground">x {proposal.doctorSuggestedMonths} cuotas</span></p>
                    </div>
                </div>

                <div className="border-t pt-6 space-y-4">
                     <h3 className="font-semibold flex items-center gap-2"><MessageSquareQuote className="h-5 w-5 text-amber-600"/> ¿No estás de acuerdo? Haz una contra-oferta</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="initial-offer">Tu Oferta de Aporte ($)</Label>
                            <Input id="initial-offer" type="number" placeholder="Ej: 300" value={initialOffer} onChange={e => setInitialOffer(e.target.value)} disabled={isProcessing} />
                        </div>
                         <div>
                            <Label htmlFor="monthly-offer">Tu Oferta Mensual ($)</Label>
                            <Input id="monthly-offer" type="number" placeholder="Ej: 100" value={monthlyOffer} onChange={e => setMonthlyOffer(e.target.value)} disabled={isProcessing} />
                        </div>
                     </div>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2 justify-end">
                <Button variant="destructive" onClick={() => handleDecision('rejected')} disabled={isProcessing}>Rechazar Propuesta</Button>
                <Button variant="outline" onClick={() => handleDecision('negotiation')} disabled={isProcessing || !initialOffer || !monthlyOffer}>Enviar Contra-oferta</Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleDecision('approved')} disabled={isProcessing}>Aprobar y Continuar</Button>
            </CardFooter>
        </Card>
      )}

      {proposal.status === 'approved' && !proposal.contractAcceptedDate && (
        <Card>
            <CardHeader>
                <CardTitle>Paso 1 de 2: Formalización del Contrato</CardTitle>
                <CardDescription>Lee los términos y condiciones de tu plan. Puedes descargarlo o enviarlo a tu correo.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2 mb-4">
                    <Button variant="outline" onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4" /> Descargar PDF</Button>
                    <Button variant="outline" onClick={handleSendEmail}><Mail className="mr-2 h-4 w-4" /> Enviar a mi Correo</Button>
                </div>
                <div onScroll={handleScroll} className="h-96 overflow-y-scroll border rounded-md bg-gray-50">
                    {userProfile && <ContractContent proposal={proposal} patientName={`${userProfile.nombre} ${userProfile.apellido}`} />}
                </div>
                {!scrolledToEnd && (
                    <div className="text-center text-sm text-blue-600 font-semibold mt-4 p-2 bg-blue-50 rounded-lg flex items-center justify-center">
                       <Scroll className="h-4 w-4 mr-2 animate-bounce" /> Desliza hasta el final para poder aceptar.
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleAcceptContract} className="w-full bg-green-600 hover:bg-green-700" disabled={!scrolledToEnd || isProcessing}>
                    {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
                    He leído y acepto los términos
                </Button>
            </CardFooter>
        </Card>
      )}

      {proposal.contractAcceptedDate && <FinancingProgressBar proposal={proposal} payments={payments} />}
      
      {proposal.status === 'negotiation' && (
        <Card className="text-center border-amber-500 bg-amber-50/50">
            <CardHeader>
                <CardTitle className="text-amber-900">Contra-propuesta Enviada</CardTitle>
                <CardDescription className="text-amber-800">
                    Tu oferta ha sido enviada al equipo administrativo. Recibirás una notificación por correo con su respuesta.
                </CardDescription>
            </CardHeader>
        </Card>
      )}

      {proposal.status === 'approved' && proposal.contractAcceptedDate && (
         <Card>
            <CardHeader>
                <CardTitle>Paso 2 de 2: Realiza tu Aporte al Plan</CardTitle>
            </CardHeader>
            <CardContent>
                 <InitialPaymentManager proposal={proposal} />
            </CardContent>
        </Card>
      )}

    </div>
  );
}
