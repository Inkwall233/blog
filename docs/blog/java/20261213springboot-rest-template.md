---
date: 2026-12-13
tags: 
  - 技术
  - JAVA
  - Spring Boot
categories:
  - 学习总结
---
# Spring Boot RestTemplate 和 服务间调用
## 服务间调用概述
在微服务架构或分布式架构中 ，一个服务经常需要调用其他服务的接口，以实现功能的整合或数据的交换。在单体应用中，我们也可能调用第三方的API，如支付、短信等。

### 常见的调用方式
| 调用方式 | 作用 |
| --- | --- |
| RestTemplate | Spring 提供的同步调用其他服务的接口 |
| webClient | Spring 5 引入的非阻塞响应式客户端，性能更好 |
| Feign | Spring Cloud 提供的声明式服务调用客户端，基于注解和配置 |
| HttpClient（Apache） | Apache 提供的 HTTP 客户端库 |


## RestTemplate简介
RestTemplate 是 Spring 提供的一个同步调用其他服务的接口。它提供了一种简单、方便的方式，用于发送 HTTP 请求并接收响应。

###  核心方法
|方法|作用|
|---|---|
|exchange(URI uri, HttpMethod method, Object body,  responseType)|通用请求，发送HTTP请求并返回响应|
|getForObject(URI uri, Class responseType)|发送GET请求并返回对象|
|postForObject(URI uri, Object body, Class responseType)|发送POST请求并返回对象|
|put(URI uri, Object body)|发送PUT请求|
|delete(URI uri)|发送DELETE请求|

### 创建和配置
RestTemplate 可以通过 Spring Boot 的自动配置来创建，也可以手动创建。
```java
RestTemplate restTemplate = new RestTemplate();
```
推荐方式：配置为Spring Bean

```java
@Bean
public RestTemplate restTemplate() {
    // 创建工程，设置超时
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(5000); // 连接超时 5 秒
    factory.setReadTimeout(10000); // 读取超时 10 秒

    return new RestTemplate(factory);
}
```
在Service中注入并使用
```java
@Service
public class MyService {
    @Autowired
    private RestTemplate restTemplate;

    public void callService() {
        // 调用其他服务的接口
        String response = restTemplate.getForObject("http://localhost:8080/api/hello", String.class);
        System.out.println(response);
    }
}
```
## 注意事项

### 1. 超时配置

外部 API 可能响应缓慢，必须设置超时时间，避免请求线程被长时间占用。

```java
SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(3000);
factory.setReadTimeout(5000);
```

### 2. 错误处理

- 外部 API 可能返回错误，必须有完善的错误处理机制
- 避免将外部异常直接暴露给客户端，转换为业务异常

### 3. 连接池

频繁调用外部 API 时，建议使用连接池（如 `HttpComponentsClientHttpRequestFactory`），避免创建过多连接。

```java
@Bean
public RestTemplate restTemplate() {
    HttpClient httpClient = HttpClients.custom()
            .setMaxConnTotal(100)
            .setMaxConnPerRoute(20)
            .build();
    HttpComponentsClientHttpRequestFactory factory = 
            new HttpComponentsClientHttpRequestFactory(httpClient);
    factory.setConnectTimeout(5000);
    factory.setReadTimeout(10000);
    return new RestTemplate(factory);
}
```

### 4. 日志记录

启用 RestTemplate 的日志，便于调试：

```yaml
logging:
  level:
    org.springframework.web.client.RestTemplate: DEBUG
```
