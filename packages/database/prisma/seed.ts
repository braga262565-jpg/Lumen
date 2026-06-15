import { PrismaClient, Vertical, AppointmentStatus, AppointmentSource, Plan, SubscriptionStatus } from '@prisma/client';
import { addDays, setHours, setMinutes, startOfDay } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpar dados existentes
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.waitlistEntry.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.workingHours.deleteMany();
  await prisma.professional.deleteMany();
  await prisma.client.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.organization.deleteMany();

  console.log('🗑️  Dados antigos limpos.');

  // ============================================
  // ORGANIZAÇÃO 1: CLÍNICA ODONTOLÓGICA
  // ============================================
  const org1 = await prisma.organization.create({
    data: {
      name: 'Clínica Sorriso Perfeito',
      slug: 'sorriso-perfeito',
      vertical: Vertical.DENTAL,
      timezone: 'America/SaoPaulo',
      settings: {
        whatsapp: {
          phoneNumberId: 'test_phone_id_1',
          businessAccountId: 'test_business_1'
        },
        features: {
          dynamicPricing: true,
          waitlist: true,
          autoReminders: true
        }
      }
    }
  });

  // Subscription
  await prisma.subscription.create({
    data: {
      organizationId: org1.id,
      plan: Plan.PRO,
      status: SubscriptionStatus.ACTIVE,
      currentPeriodStart: new Date(),
      currentPeriodEnd: addDays(new Date(), 30),
      monthlyAppointments: 1000,
      usedAppointments: 47
    }
  });

  // Profissionais
  const prof1 = await prisma.professional.create({
    data: {
      organizationId: org1.id,
      name: 'Dra. Ana Silva',
      email: 'ana.silva@sorriso.com.br',
      phone: '11987654321',
      specialty: 'Ortodontia',
      isActive: true
    }
  });

  const prof2 = await prisma.professional.create({
    data: {
      organizationId: org1.id,
      name: 'Dr. Carlos Mendes',
      email: 'carlos.mendes@sorriso.com.br',
      phone: '11987654322',
      specialty: 'Implantodontia',
      isActive: true
    }
  });

  // Horários de trabalho
  for (let day = 1; day <= 5; day++) {
    await prisma.workingHours.create({
      data: {
        professionalId: prof1.id,
        dayOfWeek: day,
        startTime: '08:00',
        endTime: '18:00',
        breakStart: '12:00',
        breakEnd: '13:00'
      }
    });

    await prisma.workingHours.create({
      data: {
        professionalId: prof2.id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '19:00',
        breakStart: '12:30',
        breakEnd: '13:30'
      }
    });
  }

  // Serviços
  const serv1 = await prisma.service.create({
    data: {
      professionalId: prof1.id,
      name: 'Limpeza e Profilaxia',
      description: 'Limpeza completa com aplicação de flúor',
      durationMinutes: 60,
      price: 200.00,
      depositAmount: 50.00,
      dynamicPricing: true,
      minDiscount: 0,
      maxDiscount: 15,
      isActive: true
    }
  });

  const serv2 = await prisma.service.create({
    data: {
      professionalId: prof1.id,
      name: 'Clareamento Dental',
      description: 'Clareamento a laser em consultório',
      durationMinutes: 90,
      price: 800.00,
      depositAmount: 200.00,
      dynamicPricing: true,
      minDiscount: 5,
      maxDiscount: 20,
      isActive: true
    }
  });

  const serv3 = await prisma.service.create({
    data: {
      professionalId: prof2.id,
      name: 'Avaliação para Implante',
      description: 'Consulta inicial e planejamento',
      durationMinutes: 45,
      price: 150.00,
      depositAmount: 0,
      dynamicPricing: false,
      isActive: true
    }
  });

  const serv4 = await prisma.service.create({
    data: {
      professionalId: prof2.id,
      name: 'Implante Unitário',
      description: 'Procedimento completo de implante',
      durationMinutes: 120,
      price: 3500.00,
      depositAmount: 1000.00,
      dynamicPricing: true,
      minDiscount: 0,
      maxDiscount: 10,
      isActive: true
    }
  });

  // Clientes
  const client1 = await prisma.client.create({
    data: {
      organizationId: org1.id,
      name: 'João Pedro Santos',
      phone: '5511999999999',
      email: 'joao.santos@email.com',
      cpf: '12345678900',
      birthDate: new Date('1985-03-15'),
      tags: ['VIP', 'Pontual'],
      totalVisits: 8,
      totalSpent: 2400.00,
      noShowCount: 0,
      lastVisitAt: addDays(new Date(), -30)
    }
  });

  const client2 = await prisma.client.create({
    data: {
      organizationId: org1.id,
      name: 'Maria Oliveira',
      phone: '5511988888888',
      email: 'maria.oliveira@email.com',
      tags: ['Novo'],
      totalVisits: 1,
      totalSpent: 200.00,
      noShowCount: 0,
      lastVisitAt: addDays(new Date(), -7)
    }
  });

  const client3 = await prisma.client.create({
    data: {
      organizationId: org1.id,
      name: 'Roberto Lima',
      phone: '5511977777777',
      email: 'roberto.lima@email.com',
      tags: ['Inadimplente'],
      totalVisits: 3,
      totalSpent: 450.00,
      noShowCount: 2,
      lastVisitAt: addDays(new Date(), -60)
    }
  });

  // Agendamentos de exemplo
  const today = startOfDay(new Date());

  // Agendamento confirmado para amanhã
  await prisma.appointment.create({
    data: {
      organizationId: org1.id,
      professionalId: prof1.id,
      clientId: client1.id,
      serviceId: serv1.id,
      startsAt: setMinutes(setHours(addDays(today, 1), 14), 0),
      endsAt: setMinutes(setHours(addDays(today, 1), 15), 0),
      status: AppointmentStatus.CONFIRMED,
      confirmedAt: new Date(),
      originalPrice: 200.00,
      finalPrice: 200.00,
      depositPaid: true,
      source: AppointmentSource.WHATSAPP
    }
  });

  // Agendamento pendente de pagamento
  await prisma.appointment.create({
    data: {
      organizationId: org1.id,
      professionalId: prof2.id,
      clientId: client2.id,
      serviceId: serv3.id,
      startsAt: setMinutes(setHours(addDays(today, 2), 10), 30),
      endsAt: setMinutes(setHours(addDays(today, 2), 11), 15),
      status: AppointmentStatus.PENDING_PAYMENT,
      originalPrice: 150.00,
      finalPrice: 150.00,
      depositPaid: false,
      source: AppointmentSource.WEB
    }
  });

  // Agendamento concluído (histórico)
  await prisma.appointment.create({
    data: {
      organizationId: org1.id,
      professionalId: prof1.id,
      clientId: client1.id,
      serviceId: serv2.id,
      startsAt: addDays(today, -30),
      endsAt: setMinutes(addDays(today, -30), 90),
      status: AppointmentStatus.COMPLETED,
      completedAt: addDays(today, -30),
      originalPrice: 800.00,
      finalPrice: 720.00,
      discountPercent: 10,
      depositPaid: true,
      source: AppointmentSource.PHONE,
      followUpDate: addDays(today, 180)
    }
  });

  // Lista de espera
  await prisma.waitlistEntry.create({
    data: {
      organizationId: org1.id,
      clientId: client3.id,
      professionalId: prof1.id,
      serviceId: serv1.id,
      preferredDays: [1, 3, 5],
      preferredPeriod: 'MORNING',
      maxWaitDays: 15,
      priority: 5,
      expiresAt: addDays(new Date(), 15)
    }
  });

  // Conversa de exemplo
  const conv1 = await prisma.conversation.create({
    data: {
      clientId: client1.id,
      channel: 'WHATSAPP',
      externalId: 'test_conv_1',
      status: 'ACTIVE'
    }
  });

  await prisma.message.create({
    data: {
      conversationId: conv1.id,
      role: 'USER',
      content: 'Oi, tem horário pra limpeza amanhã?'
    }
  });

  await prisma.message.create({
    data: {
      conversationId: conv1.id,
      role: 'ASSISTANT',
      content: 'Olá João! Claro, tenho horários amanhã às 14h e 16h30. Qual prefere?'
    }
  });

  // ============================================
  // ORGANIZAÇÃO 2: SALÃO DE BELEZA
  // ============================================
  const org2 = await prisma.organization.create({
    data: {
      name: 'Studio Beleza Pura',
      slug: 'beleza-pura',
      vertical: Vertical.BEAUTY,
      timezone: 'America/SaoPaulo',
      settings: {
        whatsapp: {
          phoneNumberId: 'test_phone_id_2'
        }
      }
    }
  });

  await prisma.subscription.create({
    data: {
      organizationId: org2.id,
      plan: Plan.STARTER,
      status: SubscriptionStatus.ACTIVE,
      currentPeriodStart: new Date(),
      currentPeriodEnd: addDays(new Date(), 30),
      monthlyAppointments: 100,
      usedAppointments: 23
    }
  });

  const prof3 = await prisma.professional.create({
    data: {
      organizationId: org2.id,
      name: 'Juliana Costa',
      email: 'juliana@belezapura.com',
      phone: '11976543210',
      specialty: 'Cabelereira',
      isActive: true
    }
  });

  for (let day = 2; day <= 6; day++) {
    await prisma.workingHours.create({
      data: {
        professionalId: prof3.id,
        dayOfWeek: day,
        startTime: '10:00',
        endTime: '20:00'
      }
    });
  }

  await prisma.service.create({
    data: {
      professionalId: prof3.id,
      name: 'Corte Feminino',
      durationMinutes: 45,
      price: 120.00,
      depositAmount: 30.00,
      isActive: true
    }
  });

  await prisma.service.create({
    data: {
      professionalId: prof3.id,
      name: 'Escova Modelada',
      durationMinutes: 30,
      price: 80.00,
      isActive: true
    }
  });

  console.log('✅ Seed concluído com sucesso!');
  console.log('');
  console.log('📊 Dados criados:');
  console.log('   - 2 Organizações (Clínica Dental + Salão de Beleza)');
  console.log('   - 3 Profissionais');
  console.log('   - 5 Serviços');
  console.log('   - 3 Clientes');
  console.log('   - 3 Agendamentos (confirmado, pendente, concluído)');
  console.log('   - 1 Entrada na lista de espera');
  console.log('   - 1 Conversa de exemplo');
  console.log('');
  console.log('🔑 IDs para teste:');
  console.log(`   Organization 1: ${org1.id}`);
  console.log(`   Organization 2: ${org2.id}`);
  console.log(`   Professional 1: ${prof1.id}`);
  console.log(`   Client 1: ${client1.id}`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
