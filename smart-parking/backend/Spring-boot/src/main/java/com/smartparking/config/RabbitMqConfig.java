package com.smartparking.config;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

    @Bean
    public Queue occupancyEventsQueue(@Value("${smartparking.rabbitmq.occupancy-queue:occupancy_events}") String queueName) {
        return QueueBuilder.durable(queueName).build();
    }
}
