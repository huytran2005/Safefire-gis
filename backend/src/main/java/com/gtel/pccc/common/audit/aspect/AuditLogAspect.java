package com.gtel.pccc.common.audit.aspect;

import com.gtel.pccc.auth.util.ClientIpResolver;
import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.audit.annotation.Audited;
import com.gtel.pccc.common.security.CurrentUser;

import jakarta.servlet.http.HttpServletRequest;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;

import org.springframework.beans.factory.BeanFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.expression.BeanFactoryResolver;
import org.springframework.expression.Expression;
import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Aspect
@Component
public class AuditLogAspect {

    private final ApplicationEventPublisher eventPublisher;
    private final BeanFactory beanFactory;

    private final ExpressionParser expressionParser =
            new SpelExpressionParser();

    public AuditLogAspect(
            ApplicationEventPublisher eventPublisher,
            BeanFactory beanFactory
    ) {
        this.eventPublisher = eventPublisher;
        this.beanFactory = beanFactory;
    }

    @Around("@annotation(audited)")
    public Object auditMethod(
            ProceedingJoinPoint joinPoint,
            Audited audited
    ) throws Throwable {

        Object[] args = joinPoint.getArgs();

        // 1. Capture data before the business method executes.
        StandardEvaluationContext beforeContext =
                createContext(args, null);

        Object beforeData = evaluate(
                audited.beforeDataExpression(),
                beforeContext
        );

        // 2. Execute the actual business operation.
        Object result = joinPoint.proceed();

        // 3. Capture the result after successful execution.
        StandardEvaluationContext afterContext =
                createContext(args, result);

        Object targetIdValue = evaluate(
                audited.targetIdExpression(),
                afterContext
        );

        Object afterData = evaluate(
                audited.afterDataExpression(),
                afterContext
        );

        String targetId = targetIdValue == null
                ? null
                : String.valueOf(targetIdValue);

        // 4. Build audit event.
        AuditEvent event = AuditEvent.of(
                resolveCurrentUserId(),
                audited.actionType(),
                audited.targetEntity(),
                targetId,
                resolveClientIp(),
                beforeData,
                afterData
        );

        // 5. Publish after transaction commit when applicable.
        publishAfterCommit(event);

        return result;
    }

    private StandardEvaluationContext createContext(
            Object[] args,
            Object result
    ) {

        StandardEvaluationContext context =
                new StandardEvaluationContext();

        context.setBeanResolver(
                new BeanFactoryResolver(beanFactory)
        );

        context.setVariable("args", args);
        context.setVariable("result", result);

        for (int i = 0; i < args.length; i++) {

            context.setVariable("p" + i, args[i]);
            context.setVariable("a" + i, args[i]);
        }

        return context;
    }

    private Object evaluate(
            String expressionText,
            StandardEvaluationContext context
    ) {

        if (expressionText == null || expressionText.isBlank()) {
            return null;
        }

        Expression expression =
                expressionParser.parseExpression(expressionText);

        return expression.getValue(context);
    }

    private Long resolveCurrentUserId() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }

        Object principal = authentication.getPrincipal();

        if (principal instanceof CurrentUser currentUser) {
            return currentUser.userId();
        }

        return null;
    }

    private String resolveClientIp() {

        if (!(RequestContextHolder.getRequestAttributes()
                instanceof ServletRequestAttributes attributes)) {
            return null;
        }

        HttpServletRequest request = attributes.getRequest();

        return ClientIpResolver.resolve(request);
    }

    private void publishAfterCommit(AuditEvent event) {

        if (TransactionSynchronizationManager.isActualTransactionActive()
                && TransactionSynchronizationManager.isSynchronizationActive()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {
                            eventPublisher.publishEvent(event);
                        }
                    }
            );

        } else {

            eventPublisher.publishEvent(event);
        }
    }
}