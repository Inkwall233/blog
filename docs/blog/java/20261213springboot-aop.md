---
date: 2026-12-13
tags: 
  - 技术
  - JAVA
  - Spring Boot
categories:
  - 学习总结
---
# AOP编程思想与动态代理机制

## AOP概述
AOP（Aspect Oriented Programming，面向切面编程）是一种编程思想，它将程序的横切关注点（如日志记录、事务管理、权限检查等）从主业务逻辑中分离出来，形成独立的切面（Aspect）。通过切面的组合，可以实现代码的复用和维护性。

为什么需要AOP？
代码重复：在多个方法中重复执行相同的逻辑，如日志记录、权限检查等。
关注点分离：将业务逻辑与横切关注点分离，提高代码的可读性和可维护性。
维护成本高：如果一个方法的逻辑发生变化，需要在多个方法中同时修改，增加维护成本。
难以复用：如果一个横切关注点在多个方法中重复使用，需要在每个方法中重复实现，增加代码量。

AOP核心概念
- 切面（Aspect）：切点+通知的集合，包含横切关注点的代码，通常由多个方法组成。
- 连接点（Join Point）：程序执行过程中，可以插入切面代码的位置。如方法调用、异常抛出等。
- 切入点（Pointcut）：匹配连接点的表达式，决定哪些连接点会被通知。
- 通知（Advice）：切面代码，根据连接点的类型，分为前通知（Before）、后通知（After）、环绕通知（Around）等。
- 代理（Proxy）：在运行时动态生成的代理对象，用于调用目标对象的方法，并在必要时插入切面代码。
- 切入点表达式（Pointcut）：用于指定切入点的表达式，通常使用 AspectJ 表达式。
- 切入点通知（Pointcut Advice）：切面代码，根据切入点的类型，分为前通知（Before）、后通知（After）、环绕通知（Around）等。

切面（Aspect）= 切点 + 通知，切点和通知共同通过织入作用到目标对象上，最终产出代理对象。

### 通知类型
- 前置通知（Before）：在连接点执行前执行，通常用于日志记录、权限检查等。
- 后置通知（AfterReturning）：在连接点执行后执行，通常用于返回值处理等。
- 最终通知（After）：方法执行完就走（无论正常还是异常，类似 finally）。
- 环绕通知（Around）：方法前后都能执行，是最强大的一种，能自己决定是否调用目标方法。。
- 异常通知（AfterThrowing）：在连接点抛出异常时执行，通常用于异常处理等。

## 底层原理：动态代理机制
AOP靠什么把增强代码插入到目标对象的方法中？
动态代理机制：在运行时动态生成代理对象，代理对象在调用目标对象方法时，会先调用切面代码，再调用目标对象方法，最后调用切面代码。
动态代理机制的实现：
- JDK动态代理：使用 JDK 提供的 Proxy 类，通过反射机制动态生成代理对象。
- CGLIB动态代理：使用 CGLIB 库，通过字节码增强技术动态生成代理对象。

### JDK动态代理（基于接口）
- 前提：目标对象必须实现接口，不能是 final 类。
- 实现：
步骤一：定义接口
```java
public interface MyService {
    void callService();
}
```
步骤二：实现目标类
```java
public class MyServiceImpl implements MyService {
    @Override
    public void callService() {
        System.out.println("调用服务");
    }
}
```
步骤三：实现InvocationHandler接口
```java
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;

public class LoggingInvocationHandler implements InvocationHandler {
    private final Object target;

    public LoggingInvocationHandler(Object target) {
        this.target = target;
    }

    @Override
    public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
        // 前置增强
        System.out.println("[JDK代理] 调用方法: " + method.getName());
        System.out.println("[JDK代理] 参数: " + Arrays.toString(args));

        // 调用目标方法
        Object result = method.invoke(target, args);

        // 后置增强
        System.out.println("[JDK代理] 方法返回: " + result);
        return result;
    }
}
```

**步骤四：创建代理对象并执行**

```java
import java.lang.reflect.Proxy;

public class JdkProxyDemo {
    public static void main(String[] args) {
        // 创建目标对象
        BookService target = new BookServiceImpl(new BookRepository());

        // 创建代理对象
        BookService proxy = (BookService) Proxy.newProxyInstance(
                target.getClass().getClassLoader(),
                target.getClass().getInterfaces(),
                new LoggingInvocationHandler(target)
        );

        // 通过代理调用方法（增强后的行为）
        Book book = new Book();
        book.setTitle("Spring Boot实战");
        book.setAuthor("Craig Walls");
        book.setPrice(79.0);
        book.setStock(15);
        proxy.createBook(book);

        List<Book> allBooks = proxy.getAllBooks();
        System.out.println("最终结果: " + allBooks);
    }
}
```

**运行结果：**

```
[JDK代理] 调用方法: createBook
[JDK代理] 参数: [Book{id=null, title='Spring Boot实战', author='Craig Walls'}]
添加Book：Spring Boot实战
[JDK代理] 方法返回: Book{id=1, title='Spring Boot实战', author='Craig Walls'}
[JDK代理] 调用方法: getAllBooks
[JDK代理] 参数: null
[JDK代理] 方法返回: [Book{id=1, title='Spring Boot实战', author='Craig Walls'}]
最终结果: [Book{id=1, title='Spring Boot实战', author='Craig Walls'}]
```

### JDK 动态代理的特点

| 特点         | 说明                       |
| ------------ | -------------------------- |
| **基于接口** | 目标类必须实现至少一个接口 |
| **内置 JVM** | 不需要额外引入依赖         |
| **性能开销** | 方法调用通过反射，性能略低 |
| **适用场景** | 目标类有接口定义时优先使用 |

## CGLIB动态代理（基于类）
CGLIB（Code Generation Library）通过继承目标类来生成代理，不需要接口。
- 前提：目标对象可以是任意类，包括 final 类。
- 实现：
步骤一：添加依赖
在非Spring Boot项目中，需要手动在添加依赖：
```xml
<dependency>
    <groupId>net.sf.cglib</groupId>
    <artifactId>cglib</artifactId>
    <version>3.3.0</version>
</dependency>
```
在 Spring Boot 项目中，直接添加 spring-boot-starter-aop 即可：
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aop</artifactId>
</dependency>
```
步骤二：定义目标类
```java
public class MyServiceImpl {
  //必须提供无参构造函数
    public MyServiceImpl() {

    }
    
}
```
步骤三：实现MethodInterceptor接口
```java
import net.sf.cglib.proxy.MethodInterceptor;
import net.sf.cglib.proxy.MethodProxy;

public class LoggingMethodInterceptor implements MethodInterceptor {
    @Override
    public Object intercept(Object obj, Method method, Object[] args, MethodProxy proxy) throws Throwable {
        // 前置增强
        System.out.println("[CGLIB代理] 调用方法: " + method.getName());
        System.out.println("[CGLIB代理] 参数: " + Arrays.toString(args));

        // 调用目标方法
        Object result = proxy.invokeSuper(obj, args);

        // 后置增强
        System.out.println("[CGLIB代理] 方法返回: " + result);
        return result;
    }
}
```

步骤四：创建代理对象并执行
```java
import net.sf.cglib.proxy.Enhancer;

public class CglibProxyDemo {
    public static void main(String[] args) {
        // 创建目标对象
        MyServiceImpl target = new MyServiceImpl();

        // 创建代理对象
        MyServiceImpl proxy = (MyServiceImpl) Enhancer.create(
                target.getClass(),
                new LoggingMethodInterceptor()
        );

        // 通过代理调用方法（增强后的行为）
        proxy.callService();
    }
}

```

CGLIB 代理的特点
| 特点         | 说明                       |
| ------------ | -------------------------- |
| **基于类** | 目标类可以是任意类，包括 final 类 |
| **性能开销** | 方法调用通过反射，性能略低 |
| **适用场景** | 目标类没有接口定义时优先使用 |
| **限制** | 不能代理 final 类和方法（无法被继承/重写） |

## Spring Aop的代理选择策略
- 如果目标类有接口定义，Spring 会使用 JDK 动态代理。
- 如果目标类没有接口定义，Spring 会使用 CGLIB 动态代理。


